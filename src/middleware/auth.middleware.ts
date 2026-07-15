import type { Request, Response, NextFunction } from 'express';

import jwt from 'jsonwebtoken';

import prisma from '../config/db.js';

import { AppError } from '../common/errors/app.error.js';
import { ErrorType } from '../common/errors/error.type.js';
import { HTTP_STATUS } from '../common/constants/http_status.js';

import logger from '../common/logger/logger.js';
import { env } from '../config/env.js';

export const authMiddleware = async (
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> => {
    try {
        const token = req.cookies.accessToken;

        if (!token) {
            throw new AppError(
                'Access token missing',

                HTTP_STATUS.UNAUTHORIZED,

                ErrorType.UNAUTHORIZED,
            );
        }

        const decoded = jwt.verify(token, env.ACCESS_TOKEN_SECRET) as {
            id: number;

            email: string;
        };

        const tokenRecord = await prisma.tokenStorage.findUnique({
            where: {
                accessToken: token,
            },
        });

        if (!tokenRecord) {
            throw new AppError(
                'Invalid or expired token',

                HTTP_STATUS.UNAUTHORIZED,

                ErrorType.UNAUTHORIZED,
            );
        }

        const user = await prisma.user.findUnique({
            where: {
                id: decoded.id,
            },
        });

        if (!user) {
            logger.warn(`Authentication failed: User not found ${decoded.id}`);

            throw new AppError(
                'User not found',

                HTTP_STATUS.UNAUTHORIZED,

                ErrorType.UNAUTHORIZED,
            );
        }

        req.user = {
            id: user.id,

            email: user.email,

            role: user.role,
        };

        next();
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            logger.warn('Invalid JWT token');

            next(
                new AppError(
                    'Invalid or expired token',

                    HTTP_STATUS.UNAUTHORIZED,

                    ErrorType.UNAUTHORIZED,
                ),
            );

            return;
        }

        next(error);
    }
};
