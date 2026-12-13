export async function bookTickets(
    userId: string,
    eventId: string,
    quantity: number,
    dependencies: {
        getEvent: (eventId: string) => Promise<any>;
        createBooking: (data: any) => Promise<any>;
        decreaseSeats: (eventId: string, quantity: number) => Promise<any>;
    }
) {
    if (!Number.isInteger(quantity) || quantity <= 0) {
        throw new Error("Ticket quantity must be a positive integer");
    }

    const event = await dependencies.getEvent(eventId);

    if (!event) {
        throw new Error("Event not found");
    }

    if (new Date(event.date) <= new Date()) {
        throw new Error("Cannot book tickets for past events");
    }

    if (event.availableSeats < quantity) {
        throw new Error("Not enough seats available");
    }

    const seatUpdate = await dependencies.decreaseSeats(eventId, quantity);

    if (seatUpdate.count === 0) {
        throw new Error("Not enough seats available");
    }

    return dependencies.createBooking({
        userId,
        eventId,
        quantity,
        ticketPrice: event.price,
        status: "CONFIRMED",
    });
}
export async function cancelBooking(
    userId: string,
    bookingId: string,
    dependencies: {
        getBooking: (id: string) => Promise<any>;
        cancel: (id: string) => Promise<any>;
        restoreSeats: (eventId: string, quantity: number) => Promise<any>;
    }
) {
    const booking = await dependencies.getBooking(bookingId);

    if (!booking) {
        throw new Error("Booking not found");
    }

    if (booking.userId !== userId) {
        throw new Error("You cannot cancel this booking");
    }

    if (booking.status === "CANCELLED") {
        throw new Error("Booking already cancelled");
    }

    if (new Date(booking.event.date) <= new Date()) {
        throw new Error("Cannot cancel booking after event has started");
    }

    const result = await dependencies.cancel(bookingId);

    await dependencies.restoreSeats(booking.eventId, booking.quantity);

    return result;
}