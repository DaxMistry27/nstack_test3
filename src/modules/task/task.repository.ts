import prisma from '../../config/db.js';

export class TaskRepository {
    async findProjectById(projectId: number) {
        return prisma.project.findUnique({
            where: {
                id: projectId,
            },
            select: {
                id: true,
            },
        });
    }

    async createTask(data: {
        title: string;
        description?: string;
        projectId: number;
    }) {
        return prisma.task.create({
            data: {
                title: data.title,
                description: data.description,
                projectId: data.projectId,
            },
        });
    }

    async findTasksByProjectId(projectId: number) {
        return prisma.task.findMany({
            where: {
                projectId,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }

    async findTaskById(id: number, projectId: number) {
        return prisma.task.findFirst({
            where: {
                id,
                projectId,
            },
        });
    }

    async updateTask(
        id: number,
        projectId: number,
        data: {
            title?: string;
            description?: string | null;
            status?: 'TODO' | 'IN_PROGRESS' | 'COMPLETED';
        },
    ) {
        const task = await this.findTaskById(id, projectId);

        if (!task) {
            return null;
        }

        return prisma.task.update({
            where: {
                id,
            },
            data,
        });
    }

    async deleteTask(id: number, projectId: number) {
        const task = await this.findTaskById(id, projectId);

        if (!task) {
            return null;
        }

        return prisma.task.delete({
            where: {
                id,
            },
        });
    }
}
