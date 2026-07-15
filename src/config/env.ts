import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
    PORT: z.string().default('3000').transform(Number),

    NODE_ENV: z
        .enum(['development', 'production', 'test'])
        .default('development'),

    DATABASE_URL: z.string(),

    ACCESS_TOKEN_SECRET: z.string(),

    REFRESH_TOKEN_SECRET: z.string(),

    CROSS_ORIGIN_URL: z.string(),
});

export const env = envSchema.parse(process.env);
