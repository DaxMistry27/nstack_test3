import type { NextFunction, Request, RequestHandler, Response } from 'express';

import { ProjectService } from './project.service.js';

import type {
    CreateProjectDto,
    ProjectParamsDto,
    UpdateProjectDto,
} from './dto/project.dto.js';

import { AppError } from '../../common/errors/app.error.js';
import { ErrorType } from '../../common/errors/error.type.js';
import { HTTP_STATUS } from '../../common/constants/http_status.js';
import { sendResponse } from '../../common/utils/response.js';

export class ProjectController {
    private projectService = new ProjectService();

    createProject: RequestHandler<
        Record<string, never>,
        unknown,
        CreateProjectDto
    > = async (
        req: Request<unknown, unknown, CreateProjectDto>,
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

            const project = await this.projectService.createProject(
                req.body,
                userId,
            );

            sendResponse(
                res,

                HTTP_STATUS.CREATED,

                true,

                'Project created successfully',

                project,
            );
        } catch (error) {
            next(error);
        }
    };

    getProjects: RequestHandler = async (
        req: Request,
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

            const projects = await this.projectService.getProjects(userId);

            sendResponse(
                res,

                HTTP_STATUS.OK,

                true,

                'Projects fetched successfully',

                projects,
            );
        } catch (error) {
            next(error);
        }
    };

    getProjectById: RequestHandler<ProjectParamsDto> = async (
        req: Request<ProjectParamsDto>,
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

            const projectId = Number(req.params.id);

            const project = await this.projectService.getProjectById(
                projectId,
                userId,
            );

            sendResponse(
                res,

                HTTP_STATUS.OK,

                true,

                'Project fetched successfully',

                project,
            );
        } catch (error) {
            next(error);
        }
    };

    updateProject: RequestHandler<ProjectParamsDto, unknown, UpdateProjectDto> =
        async (
            req: Request<ProjectParamsDto, unknown, UpdateProjectDto>,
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

                const projectId = Number(req.params.id);

                const project = await this.projectService.updateProject(
                    projectId,
                    userId,
                    req.body,
                );

                sendResponse(
                    res,

                    HTTP_STATUS.OK,

                    true,

                    'Project updated successfully',

                    project,
                );
            } catch (error) {
                next(error);
            }
        };

    deleteProject: RequestHandler<ProjectParamsDto> = async (
        req: Request<ProjectParamsDto>,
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

            const projectId = Number(req.params.id);

            await this.projectService.deleteProject(projectId, userId);

            sendResponse(
                res,

                HTTP_STATUS.OK,

                true,

                'Project deleted successfully',

                null,
            );
        } catch (error) {
            next(error);
        }
    };
}
