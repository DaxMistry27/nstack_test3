import type { NextFunction, Request, RequestHandler, Response } from 'express';

import type { ZodType } from 'zod';
import { HTTP_STATUS } from '../common/constants/http_status.js';
import type { ParsedQs } from 'qs';
import type { ParamsDictionary } from 'express-serve-static-core';

type ValidationSchema = {
    body?: unknown;

    params?: unknown;

    query?: unknown;
};

export const validate = <
    P = ParamsDictionary,
    ResBody = unknown,
    ReqBody = unknown,
    ReqQuery = ParsedQs,
>(
    schema: ZodType<ValidationSchema>,
) => {
    return (
        req: Request<P, ResBody, ReqBody, ReqQuery>,
        res: Response,
        next: NextFunction,
    ): ReturnType<RequestHandler<P, ResBody, ReqBody, ReqQuery>> => {
        const result = schema.safeParse({
            body: req.body,

            params: req.params,

            query: req.query,
        });

        if (!result.success) {
            res.status(HTTP_STATUS.BAD_REQUEST).json({
                success: false,

                message: 'Validation failed',

                errors: result.error.issues,
            });

            return;
        }

        if (result.data.body !== undefined) {
            req.body = result.data.body as ReqBody;
        }

        if (result.data.params !== undefined) {
            req.params = result.data.params as typeof req.params;
        }

        if (result.data.query !== undefined) {
            req.query = result.data.query as typeof req.query;
        }

        next();
    };
};
