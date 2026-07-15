import type { NextFunction, Request, RequestHandler, Response } from 'express';

import { TaskService } from './task.service.js';

import type {
    CreateTaskDto,
    ProjectTaskParamsDto,
    TaskParamsDto,
    UpdateTaskDto,
} from './dto/task.dto.js';

import { AppError } from '../../common/errors/app.error.js';
import { ErrorType } from '../../common/errors/error.type.js';
import { HTTP_STATUS } from '../../common/constants/http_status.js';
import { sendResponse } from '../../common/utils/response.js';

export class TaskController {
    private taskService = new TaskService();

    createTask: RequestHandler<ProjectTaskParamsDto, unknown, CreateTaskDto> =
        async (
            req: Request<ProjectTaskParamsDto, unknown, CreateTaskDto>,
            res: Response,
            next: NextFunction,
        ): Promise<void> => {
            try {
                const userId = req.user?.id;

                if (!userId) {
                    throw new AppError(
                        'Authentication required',
                        HTTP_STATUS.UNAUTHORIZED,
                        ErrorType.UNAUTHORIZED,
                    );
                }

                const projectId = Number(req.params.projectId);

                const task = await this.taskService.createTask(
                    projectId,
                    req.body,
                );

                sendResponse(
                    res,
                    HTTP_STATUS.CREATED,
                    true,
                    'Task created successfully',
                    task,
                );
            } catch (error) {
                next(error);
            }
        };

    getTasks: RequestHandler<ProjectTaskParamsDto> = async (
        req: Request<ProjectTaskParamsDto>,
        res: Response,
        next: NextFunction,
    ): Promise<void> => {
        try {
            const userId = req.user?.id;

            if (!userId) {
                throw new AppError(
                    'Authentication required',
                    HTTP_STATUS.UNAUTHORIZED,
                    ErrorType.UNAUTHORIZED,
                );
            }

            const projectId = Number(req.params.projectId);

            const tasks = await this.taskService.getTasks(projectId);

            sendResponse(
                res,
                HTTP_STATUS.OK,
                true,
                'Tasks fetched successfully',
                tasks,
            );
        } catch (error) {
            next(error);
        }
    };

    getTaskById: RequestHandler<TaskParamsDto> = async (
        req: Request<TaskParamsDto>,
        res: Response,
        next: NextFunction,
    ): Promise<void> => {
        try {
            const userId = req.user?.id;

            if (!userId) {
                throw new AppError(
                    'Authentication required',
                    HTTP_STATUS.UNAUTHORIZED,
                    ErrorType.UNAUTHORIZED,
                );
            }

            const projectId = Number(req.params.projectId);
            const taskId = Number(req.params.id);

            const task = await this.taskService.getTaskById(taskId, projectId);

            sendResponse(
                res,
                HTTP_STATUS.OK,
                true,
                'Task fetched successfully',
                task,
            );
        } catch (error) {
            next(error);
        }
    };

    updateTask: RequestHandler<TaskParamsDto, unknown, UpdateTaskDto> = async (
        req: Request<TaskParamsDto, unknown, UpdateTaskDto>,
        res: Response,
        next: NextFunction,
    ): Promise<void> => {
        try {
            const userId = req.user?.id;

            if (!userId) {
                throw new AppError(
                    'Authentication required',
                    HTTP_STATUS.UNAUTHORIZED,
                    ErrorType.UNAUTHORIZED,
                );
            }

            const projectId = Number(req.params.projectId);
            const taskId = Number(req.params.id);

            const task = await this.taskService.updateTask(
                taskId,
                projectId,
                req.body,
            );

            sendResponse(
                res,
                HTTP_STATUS.OK,
                true,
                'Task updated successfully',
                task,
            );
        } catch (error) {
            next(error);
        }
    };

    deleteTask: RequestHandler<TaskParamsDto> = async (
        req: Request<TaskParamsDto>,
        res: Response,
        next: NextFunction,
    ): Promise<void> => {
        try {
            const userId = req.user?.id;

            if (!userId) {
                throw new AppError(
                    'Authentication required',
                    HTTP_STATUS.UNAUTHORIZED,
                    ErrorType.UNAUTHORIZED,
                );
            }

            const projectId = Number(req.params.projectId);
            const taskId = Number(req.params.id);

            await this.taskService.deleteTask(taskId, projectId);

            sendResponse(
                res,
                HTTP_STATUS.OK,
                true,
                'Task deleted successfully',
                null,
            );
        } catch (error) {
            next(error);
        }
    };
}
