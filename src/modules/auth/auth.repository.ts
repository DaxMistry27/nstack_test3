import prisma from '../../config/db.js';

export class AuthRepository {
    // Register user
    async createUser(data: { name: string; email: string; password: string }) {
        return await prisma.user.create({
            data: {
                ...data,
            },
            select: {
                id: true,

                name: true,

                email: true,

                role: true,

                createdAt: true,

                updatedAt: true,
            },
        });
    }

    // Find user during login
    async findByEmail(email: string) {
        return await prisma.user.findUnique({
            where: {
                email,
            },
            select: {
                id: true,

                name: true,

                email: true,

                password: true,

                role: true,

                createdAt: true,

                updatedAt: true,
            },
        });
    }

    // Find user by id
    async findById(id: number) {
        return await prisma.user.findUnique({
            where: {
                id,
            },
            select: {
                id: true,

                name: true,

                email: true,

                role: true,

                createdAt: true,

                updatedAt: true,
            },
        });
    }

    async createTokenStorage(data: {
        userId: number;
        accessToken: string;
        refreshToken: string;
        accessTokenExpiresAt: Date;
        refreshTokenExpiresAt: Date;
    }) {
        return await prisma.tokenStorage.create({
            data,
        });
    }

    async findTokenByAccessToken(accessToken: string) {
        return await prisma.tokenStorage.findUnique({
            where: {
                accessToken,
            },
        });
    }

    async findTokenByRefreshToken(refreshToken: string) {
        return await prisma.tokenStorage.findUnique({
            where: {
                refreshToken,
            },
        });
    }

    async updateTokensByRefreshToken(data: {
        refreshToken: string;
        accessToken: string;
        accessTokenExpiresAt: Date;
    }) {
        return await prisma.tokenStorage.update({
            where: {
                refreshToken: data.refreshToken,
            },
            data: {
                accessToken: data.accessToken,
                accessTokenExpiresAt: data.accessTokenExpiresAt,
            },
        });
    }

    async deleteTokensByAccessToken(accessToken: string) {
        return await prisma.tokenStorage.deleteMany({
            where: {
                accessToken,
            },
        });
    }

    async deleteTokensByRefreshToken(refreshToken: string) {
        return await prisma.tokenStorage.deleteMany({
            where: {
                refreshToken,
            },
        });
    }
}
