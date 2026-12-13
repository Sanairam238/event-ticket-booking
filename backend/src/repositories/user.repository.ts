import type { PrismaClient } from "../generated/prisma/client";

export class UserRepository {
    constructor(private prisma: PrismaClient) { }

    async findByEmail(email: string) {
        return this.prisma.user.findUnique({
            where: { email },
        });
    }

    async createUser(data: {
        name: string;
        email: string;
        password: string;
        role: "CUSTOMER";
    }) {
        return this.prisma.user.create({
            data,
        });
    }
}