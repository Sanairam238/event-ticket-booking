import { BookingRepository } from "../repositories/booking.repository";
import { prisma } from "../config/prisma";
import { bookTickets, cancelBooking } from "./booking.service";

export async function createBooking(
    userId: string,
    eventId: string,
    quantity: number
) {
    return prisma.$transaction(async (tx) => {
        const repository = new BookingRepository(tx as any);

        return bookTickets(userId, eventId, quantity, {
            getEvent: (id) => repository.getEvent(id),
            decreaseSeats: (id, count) =>
                repository.decreaseSeats(id, count),
            createBooking: (data) => repository.createBooking(data),
        });
    });
}

export async function getMyBookings(userId: string) {
    const repository = new BookingRepository(prisma);
    return repository.getUserBookings(userId);
}

export async function cancelExistingBooking(
    userId: string,
    bookingId: string
) {
    return prisma.$transaction(async (tx) => {
        const repository = new BookingRepository(tx as any);

        return cancelBooking(userId, bookingId, {
            getBooking: async (id) => {
                const booking = await repository.getBooking(id);
                if (!booking) return null;

                const event = await repository.getEvent(booking.eventId);
                return { ...booking, event };
            },
            cancel: (id) => repository.cancelBooking(id),
            restoreSeats: (id, quantity) =>
                repository.restoreSeats(id, quantity),
        });
    });
}