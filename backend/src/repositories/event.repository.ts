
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

    async findUpcomingEvents() {
        return this.prisma.event.findMany({
            where: {
                date: {
                    gte: new Date(),
                },
            },
            orderBy: {
                date: "asc",
            },
        });
    }

    async searchEvents(filters: {
        name?: string;
        venue?: string;
        category?: string;
        date?: string;
        minPrice?: number;
        maxPrice?: number;
    }) {
        return this.prisma.event.findMany({
            where: {
                date: {
                    gte: new Date(),
                },
                ...(filters.name && {
                    name: {
                        contains: filters.name,
                        mode: "insensitive",
                    },
                }),
                ...(filters.venue && {
                    venue: {
                        contains: filters.venue,
                        mode: "insensitive",
                    },
                }),
                ...(filters.category && {
                    category: {
                        equals: filters.category,
                        mode: "insensitive",
                    },
                }),
                ...(filters.date && {
                    date: {
                        gte: new Date(filters.date),
                        lt: new Date(
                            new Date(filters.date).getTime() + 24 * 60 * 60 * 1000
                        ),
                    },
                }),
                ...(filters.minPrice !== undefined || filters.maxPrice !== undefined
                    ? {
                        price: {
                            ...(filters.minPrice !== undefined && {
                                gte: filters.minPrice,
                            }),
                            ...(filters.maxPrice !== undefined && {
                                lte: filters.maxPrice,
                            }),
                        },
                    }
                    : {}),
            },
            orderBy: {
                date: "asc",
            },
        });
    }

    async updateEvent(id: string, data: {
        name?: string;
        description?: string;
        venue?: string;
        category?: string;
        date?: Date;
        price?: number;
    }) {
        return this.prisma.event.update({
            where: { id },
            data,
        });
    }

    async deleteEvent(id: string) {
        return this.prisma.event.delete({
            where: { id },
        });
    }
    async addSeats(id: string, seats: number) {
        return this.prisma.event.update({
            where: { id },
            data: {
                totalSeats: { increment: seats },
                availableSeats: { increment: seats },
            },
        });
    }
}
