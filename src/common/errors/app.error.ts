import type { ErrorType } from './error.type.js';

export class AppError extends Error {
    statusCode: number;
    errorType: ErrorType;
    isOperational: boolean;

    constructor(message: string, statusCode: number, errorType: ErrorType) {
        super(message);

        this.name = 'AppError';
        this.statusCode = statusCode;
        this.errorType = errorType;
        this.isOperational = true;

        Error.captureStackTrace(this, this.constructor);
    }
}
