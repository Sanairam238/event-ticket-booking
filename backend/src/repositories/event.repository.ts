
import type { PrismaClient } from "../generated/prisma/client";

export class EventRepository {
    constructor(private prisma: PrismaClient) { }

    async findByCode(code: string) {
        return this.prisma.event.findUnique({
            where: { code },
        });
    }

    async createEvent(data: {
        code: string;
        name: string;
        description: string;
        venue: string;
        category: string;
        date: Date;
        price: number;
        totalSeats: number;
        availableSeats: number;
    }) {
        return this.prisma.event.create({
            data,
        });
    }
}
