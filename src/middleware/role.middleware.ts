import type { Request, Response, NextFunction } from 'express';

import { AppError } from '../common/errors/app.error.js';

import { ErrorType } from '../common/errors/error.type.js';

import { HTTP_STATUS } from '../common/constants/http_status.js';

import logger from '../common/logger/logger.js';

type AppRole = 'USER' | 'ADMIN';

export const roleMiddleware = (allowedRoles: AppRole[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user) {
            next(
                new AppError(
                    'Authentication required',

                    HTTP_STATUS.UNAUTHORIZED,

                    ErrorType.UNAUTHORIZED,
                ),
            );

            return;
        }

        const hasRole = allowedRoles.includes(req.user.role);

        if (!hasRole) {
            logger.warn(`Role access denied for user ${req.user.id}`);

            next(
                new AppError(
                    'Role not allowed to take this action',

                    HTTP_STATUS.FORBIDDEN,

                    ErrorType.FORBIDDEN,
                ),
            );

            return;
        }

        next();
    };
};
