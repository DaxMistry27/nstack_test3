import { z } from 'zod';

// Register validation

export const registerSchema = z.object({
    body: z.object({
        name: z.string().min(3, 'Name must contain minimum 3 characters'),

        email: z.string().email('Invalid email format'),

        password: z
            .string()
            .min(6, 'Password must contain minimum 6 characters'),
    }),
});

// Login validation

export const loginSchema = z.object({
    body: z.object({
        email: z.string().email('Invalid email format'),

        password: z
            .string()
            .min(6, 'Password must contain minimum 6 characters'),
    }),
});
