import { PrismaClient } from "../generated/prisma/client";

export class BookingRepository {
    constructor(private prisma: PrismaClient) { }

    async getEvent(eventId: string) {
        return this.prisma.event.findUnique({
            where: { id: eventId },
        });
    }
    async decreaseSeats(eventId: string, quantity: number) {
        return this.prisma.event.updateMany({
            where: {
                id: eventId,
                availableSeats: { gte: quantity },
            },
            data: {
                availableSeats: { decrement: quantity },
            },
        });
    }

    async createBooking(data: {
        userId: string;
        eventId: string;
        quantity: number;
        ticketPrice: number;
        status: "CONFIRMED";
    }) {
        return this.prisma.booking.create({
            data,
        });
    }
    async getUserBookings(userId: string) {
        return this.prisma.booking.findMany({
            where: { userId },
            include: {
                event: true,
            },
            orderBy: {
                createdAt: "desc",
            },
        });
    }

    async getBooking(bookingId: string) {
        return this.prisma.booking.findUnique({
            where: { id: bookingId },
        });
    }
    async cancelBooking(bookingId: string) {
        return this.prisma.booking.update({
            where: { id: bookingId },
            data: { status: "CANCELLED" },
        });
    }

    async restoreSeats(eventId: string, quantity: number) {
        return this.prisma.event.update({
            where: { id: eventId },
            data: {
                availableSeats: { increment: quantity },
            },
        });
    }
}