import { ProjectRepository } from './project.repository.js';

import type { CreateProjectDto, UpdateProjectDto } from './dto/project.dto.js';

import { AppError } from '../../common/errors/app.error.js';
import { ErrorType } from '../../common/errors/error.type.js';
import { HTTP_STATUS } from '../../common/constants/http_status.js';
import logger from '../../common/logger/logger.js';

export class ProjectService {
    private projectRepository = new ProjectRepository();

    async createProject(data: CreateProjectDto, ownerId: number) {
        const project = await this.projectRepository.createProject({
            title: data.title,
            description: data.description,
            ownerId,
        });

        logger.info(`Project created successfully: ${project.id}`);

        return project;
    }

    async getProjects() {
        return this.projectRepository.findAllProjects();
    }

    async getProjectById(id: number) {
        const project = await this.projectRepository.findProjectById(id);

        if (!project) {
            throw new AppError(
                'Project not found',
                HTTP_STATUS.NOT_FOUND,
                ErrorType.NOT_FOUND,
            );
        }

        return project;
    }

    async updateProject(id: number, ownerId: number, data: UpdateProjectDto) {
        const project = await this.projectRepository.findProjectById(id);

        if (!project) {
            throw new AppError(
                'Project not found',
                HTTP_STATUS.NOT_FOUND,
                ErrorType.NOT_FOUND,
            );
        }

        if (project.ownerId !== ownerId) {
            throw new AppError(
                'Only project owner can update the project',
                HTTP_STATUS.FORBIDDEN,
                ErrorType.FORBIDDEN,
            );
        }

        const updatedProject = await this.projectRepository.updateProject(
            id,
            data,
        );

        logger.info(`Project updated successfully: ${updatedProject.id}`);

        return updatedProject;
    }

    async deleteProject(id: number) {
        const project = await this.projectRepository.deleteProject(id);

        if (!project) {
            throw new AppError(
                'Project not found',
                HTTP_STATUS.NOT_FOUND,
                ErrorType.NOT_FOUND,
            );
        }

        logger.info(`Project deleted successfully: ${project.id}`);

        return project;
    }
}
