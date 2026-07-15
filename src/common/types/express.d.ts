type AppRole = 'USER' | 'ADMIN';

declare global {
    namespace Express {
        interface Request {
            user?: {
                id: number;
                email: string;
                role: AppRole;
            };
        }
    }
}

export {};
