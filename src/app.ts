import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';

// Routes
import authRouter from './modules/auth/auth.route.js';
import { projectRoute } from './modules/project/project.route.js';
import { taskRoute } from './modules/task/task.route.js';
import { AppError } from './common/errors/app.error.js';
import { HTTP_STATUS } from './common/constants/http_status.js';
import { ErrorType } from './common/errors/error.type.js';
import { env } from './config/env.js';
import { errorMiddleware } from './middleware/error.middleware.js';

const app = express();

// ======================
// Global Middleware
// ======================

// Parse JSON body
app.use(express.json());
// Parse cookies
app.use(cookieParser());

// CORS
app.use(
    cors({
        origin: env.CROSS_ORIGIN_URL,
        credentials: true,
    }),
);

// ======================
// Routes
// ======================

app.use('/projects', projectRoute);
app.use('/auth', authRouter);
app.use('/projects/:projectId/tasks', taskRoute);

// Health check

app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'API is running',
    });
});

// 404 Handler
app.use((req, res, next) => {
    next(
        new AppError(
            'Route not found',
            HTTP_STATUS.NOT_FOUND,
            ErrorType.NOT_FOUND,
        ),
    );
});

// LAST middleware
app.use(errorMiddleware);

export default app;
