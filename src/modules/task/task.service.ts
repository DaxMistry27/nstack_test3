import { TaskRepository } from './task.repository.js';

import type { CreateTaskDto, UpdateTaskDto } from './dto/task.dto.js';

import { AppError } from '../../common/errors/app.error.js';
import { ErrorType } from '../../common/errors/error.type.js';
import { HTTP_STATUS } from '../../common/constants/http_status.js';
import logger from '../../common/logger/logger.js';

export class TaskService {
    private taskRepository = new TaskRepository();

    async createTask(projectId: number, data: CreateTaskDto) {
        const project = await this.taskRepository.findProjectById(projectId);

        if (!project) {
            throw new AppError(
                'Project not found',
                HTTP_STATUS.NOT_FOUND,
                ErrorType.NOT_FOUND,
            );
        }

        const task = await this.taskRepository.createTask({
            title: data.title,
            description: data.description,
            projectId,
        });

        logger.info(`Task created successfully: ${task.id}`);

        return task;
    }

    async getTasks(projectId: number) {
        const project = await this.taskRepository.findProjectById(projectId);

        if (!project) {
            throw new AppError(
                'Project not found',
                HTTP_STATUS.NOT_FOUND,
                ErrorType.NOT_FOUND,
            );
        }

        return this.taskRepository.findTasksByProjectId(projectId);
    }

    async getTaskById(id: number, projectId: number) {
        const task = await this.taskRepository.findTaskById(id, projectId);

        if (!task) {
            throw new AppError(
                'Task not found',
                HTTP_STATUS.NOT_FOUND,
                ErrorType.NOT_FOUND,
            );
        }

        return task;
    }

    async updateTask(id: number, projectId: number, data: UpdateTaskDto) {
        const task = await this.taskRepository.updateTask(id, projectId, data);

        if (!task) {
            throw new AppError(
                'Task not found',
                HTTP_STATUS.NOT_FOUND,
                ErrorType.NOT_FOUND,
            );
        }

        logger.info(`Task updated successfully: ${task.id}`);

        return task;
    }

    async deleteTask(id: number, projectId: number) {
        const task = await this.taskRepository.deleteTask(id, projectId);

        if (!task) {
            throw new AppError(
                'Task not found',
                HTTP_STATUS.NOT_FOUND,
                ErrorType.NOT_FOUND,
            );
        }

        logger.info(`Task deleted successfully: ${task.id}`);

        return task;
    }
}
