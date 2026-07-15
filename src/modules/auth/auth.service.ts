import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

import { AuthRepository } from './auth.repository.js';

import type { RegisterDto, LoginDto } from './dto/auth.dto.js';

import { AppError } from '../../common/errors/app.error.js';

import { ErrorType } from '../../common/errors/error.type.js';

import { HTTP_STATUS } from '../../common/constants/http_status.js';

import { env } from '../../config/env.js';

import logger from '../../common/logger/logger.js';

export class AuthService {
    private authRepository = new AuthRepository();

    async register(data: RegisterDto) {
        const existingUser = await this.authRepository.findByEmail(data.email);

        if (existingUser) {
            logger.warn(
                `Registration failed: Email already exists - ${data.email}`,
            );

            throw new AppError(
                'Email already exists',

                HTTP_STATUS.CONFLICT,

                ErrorType.CONFLICT,
            );
        }

        const hashedPassword = await bcrypt.hash(data.password, 10);

        const user = await this.authRepository.createUser({
            name: data.name,

            email: data.email,

            password: hashedPassword,
        });

        logger.info(`User registered successfully: ${user.email}`);

        return user;
    }

    async login(data: LoginDto) {
        const user = await this.authRepository.findByEmail(data.email);

        if (!user) {
            logger.warn(`Login failed: User not found - ${data.email}`);

            throw new AppError(
                'Invalid email or password',

                HTTP_STATUS.UNAUTHORIZED,

                ErrorType.UNAUTHORIZED,
            );
        }

        const isPasswordValid = await bcrypt.compare(
            data.password,

            user.password,
        );

        if (!isPasswordValid) {
            logger.warn(`Login failed: Invalid password - ${data.email}`);

            throw new AppError(
                'Invalid email or password',

                HTTP_STATUS.UNAUTHORIZED,

                ErrorType.UNAUTHORIZED,
            );
        }

        const accessToken = jwt.sign(
            {
                id: user.id,
                email: user.email,
                role: user.role,
            },

            env.ACCESS_TOKEN_SECRET,

            {
                expiresIn: '15m',
            },
        );

        const refreshToken = jwt.sign(
            {
                id: user.id,
            },

            env.REFRESH_TOKEN_SECRET,

            {
                expiresIn: '7d',
            },
        );

        await this.authRepository.createTokenStorage({
            userId: user.id,

            accessToken,

            refreshToken,

            accessTokenExpiresAt: new Date(Date.now() + 15 * 60 * 1000),

            refreshTokenExpiresAt: new Date(
                Date.now() + 7 * 24 * 60 * 60 * 1000,
            ),
        });

        logger.info(`User logged in successfully: ${user.email}`);

        return {
            accessToken,

            refreshToken,

            user: {
                id: user.id,

                email: user.email,

                role: user.role,
            },
        };
    }

    async refresh(refreshToken: string) {
        const tokenRecord =
            await this.authRepository.findTokenByRefreshToken(refreshToken);

        if (!tokenRecord) {
            throw new AppError(
                'Invalid refresh token',

                HTTP_STATUS.UNAUTHORIZED,

                ErrorType.UNAUTHORIZED,
            );
        }

        const decoded = jwt.verify(refreshToken, env.REFRESH_TOKEN_SECRET) as {
            id: number;
        };

        if (decoded.id !== tokenRecord.userId) {
            throw new AppError(
                'Invalid refresh token',

                HTTP_STATUS.UNAUTHORIZED,

                ErrorType.UNAUTHORIZED,
            );
        }

        const accessToken = jwt.sign(
            {
                id: decoded.id,
            },
            env.ACCESS_TOKEN_SECRET,
            {
                expiresIn: '15m',
            },
        );

        await this.authRepository.updateTokensByRefreshToken({
            refreshToken,

            accessToken,

            accessTokenExpiresAt: new Date(Date.now() + 15 * 60 * 1000),
        });

        return {
            accessToken,
        };
    }

    async logout(accessToken: string, refreshToken: string) {
        await this.authRepository.deleteTokensByAccessToken(accessToken);
        await this.authRepository.deleteTokensByRefreshToken(refreshToken);

        logger.info('User logged out successfully');

        return true;
    }
}
