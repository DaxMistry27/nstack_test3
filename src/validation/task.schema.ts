import { z } from 'zod';

const taskStatusSchema = z.enum(['TODO', 'IN_PROGRESS', 'COMPLETED']);

export const createTaskSchema = z.object({
    body: z.object({
        title: z.string().trim().min(1, 'Title is required').max(255),

        description: z.string().trim().max(1000),
    }),

    params: z.object({
        projectId: z.coerce.number().int().positive(),
    }),
});

export const updateTaskSchema = z.object({
    body: z.object({
        title: z.string().trim().min(1).max(255).optional(),

        description: z
            .union([z.string().trim().max(1000), z.null()])
            .optional(),

        status: taskStatusSchema.optional(),
    }),

    params: z.object({
        projectId: z.coerce.number().int().positive(),

        id: z.coerce.number().int().positive(),
    }),
});

export const taskParamsSchema = z.object({
    params: z.object({
        projectId: z.coerce.number().int().positive(),

        id: z.coerce.number().int().positive(),
    }),
});
