import type { Request, Response, NextFunction } from 'express';

import { AuthService } from './auth.service.js';

import type { RegisterDto, LoginDto } from './dto/auth.dto.js';

import { AppError } from '../../common/errors/app.error.js';

import { ErrorType } from '../../common/errors/error.type.js';

import { HTTP_STATUS } from '../../common/constants/http_status.js';

import { sendResponse } from '../../common/utils/response.js';

import { env } from '../../config/env.js';

export class AuthController {
    private authService = new AuthService();

    register = async (
        req: Request<unknown, unknown, RegisterDto>,
        res: Response,
        next: NextFunction,
    ): Promise<void> => {
        try {
            const user = await this.authService.register(req.body);

            sendResponse(
                res,

                HTTP_STATUS.CREATED,

                true,

                'User registered successfully',

                user,
            );
        } catch (error) {
            next(error);
        }
    };

    login = async (
        req: Request<unknown, unknown, LoginDto>,
        res: Response,
        next: NextFunction,
    ): Promise<void> => {
        try {
            const result = await this.authService.login(req.body);

            res.cookie('accessToken', result.accessToken, {
                httpOnly: true,

                secure: env.NODE_ENV === 'production',

                sameSite: 'strict',

                maxAge: 15 * 60 * 1000,
            });

            res.cookie('refreshToken', result.refreshToken, {
                httpOnly: true,

                secure: env.NODE_ENV === 'production',

                sameSite: 'strict',

                maxAge: 7 * 24 * 60 * 60 * 1000,
            });

            sendResponse(
                res,

                HTTP_STATUS.OK,

                true,

                'Login successful',

                {
                    user: result.user,
                },
            );
        } catch (error) {
            next(error);
        }
    };

    refresh = async (
        req: Request,
        res: Response,
        next: NextFunction,
    ): Promise<void> => {
        try {
            const refreshToken = req.cookies.refreshToken;

            if (!refreshToken) {
                throw new AppError(
                    'Refresh token missing',
                    HTTP_STATUS.UNAUTHORIZED,
                    ErrorType.UNAUTHORIZED,
                );
            }

            const result = await this.authService.refresh(refreshToken);

            res.cookie('accessToken', result.accessToken, {
                httpOnly: true,
                secure: env.NODE_ENV === 'production',
                sameSite: 'strict',
                maxAge: 15 * 60 * 1000,
            });

            sendResponse(
                res,
                HTTP_STATUS.OK,
                true,
                'Token refreshed successfully',
                null,
            );
        } catch (error) {
            next(error);
        }
    };

    logout = async (
        req: Request,
        res: Response,
        next: NextFunction,
    ): Promise<void> => {
        try {
            const accessToken = req.cookies.accessToken;

            const refreshToken = req.cookies.refreshToken;

            if (!accessToken || !refreshToken) {
                throw new AppError(
                    'Already logged out',

                    HTTP_STATUS.UNAUTHORIZED,

                    ErrorType.UNAUTHORIZED,
                );
            }

            await this.authService.logout(accessToken, refreshToken);

            res.clearCookie('accessToken');

            res.clearCookie('refreshToken');

            sendResponse(
                res,

                HTTP_STATUS.OK,

                true,

                'Logout successful',

                null,
            );
        } catch (error) {
            next(error);
        }
    };
}
