import type { Request, Response, NextFunction } from 'express';

import { AppError } from '../common/errors/app.error.js';

import { ErrorType } from '../common/errors/error.type.js';

import { HTTP_STATUS } from '../common/constants/http_status.js';

import logger from '../common/logger/logger.js';

export const errorMiddleware = (
    error: unknown,
    _req: Request,
    res: Response,
    _next: NextFunction,
) => {
    // Known application errors
    if (error instanceof AppError) {
        logger.error({
            type: error.errorType,

            message: error.message,

            statusCode: error.statusCode,
        });

        res.status(error.statusCode).json({
            success: false,

            type: error.errorType,

            message: error.message,
        });

        return;
    }

    // Unknown errors
    logger.error(error);

    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,

        type: ErrorType.INTERNAL_SERVER_ERROR,

        message: 'Internal server error',
    });
};
