import prisma from '../../config/db.js';
import type { UpdateProjectDto } from './dto/project.dto.js';

export class ProjectRepository {
    async createProject(data: {
        title: string;
        description: string;
        ownerId: number;
    }) {
        return prisma.project.create({
            data: {
                title: data.title,
                description: data.description,
                ownerId: data.ownerId,
            },
        });
    }

    async findAllProjects() {
        return prisma.project.findMany({
            include: {
                owner: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }

    async findProjectById(id: number) {
        return prisma.project.findUnique({
            where: {
                id,
            },
        });
    }

    async updateProject(id: number, data: UpdateProjectDto) {
        return prisma.project.update({
            where: {
                id,
            },
            data,
        });
    }

    async deleteProject(id: number) {
        const project = await this.findProjectById(id);

        if (!project) {
            return null;
        }

        return prisma.project.delete({
            where: {
                id,
            },
        });
    }
}
