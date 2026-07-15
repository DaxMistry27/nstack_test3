import { z } from 'zod';

export const createProjectSchema = z.object({
    body: z.object({
        title: z.string().trim().min(1, 'Title is required').max(255),

        description: z.string().trim().max(1000),
    }),
});

export const updateProjectSchema = z.object({
    params: z.object({
        id: z.coerce.number().int().positive(),
    }),

    body: z.object({
        title: z.string().trim().min(1).max(255).optional(),

        description: z
            .union([z.string().trim().max(1000), z.null()])
            .optional(),
    }),
});

export const projectIdSchema = z.object({
    params: z.object({
        id: z.coerce.number().int().positive(),
    }),
});
