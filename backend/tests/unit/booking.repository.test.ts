import { BookingRepository } from "../../src/repositories/booking.repository";

describe("Booking Repository", () => {
    it("should retrieve an event by ID", async () => {
        const mockFindUnique = jest.fn().mockResolvedValue({
            id: "event-1",
            price: 500,
            availableSeats: 10,
        });

        const mockPrisma = {
            event: {
                findUnique: mockFindUnique,
            },
        };

        const repository = new BookingRepository(mockPrisma as any);

        const result = await repository.getEvent("event-1");

        expect(mockFindUnique).toHaveBeenCalledWith({
            where: { id: "event-1" },
        });
        expect(result.price).toBe(500);
    });
    it("should retrieve bookings for a user", async () => {
        const mockFindMany = jest.fn().mockResolvedValue([
            { id: "booking-1", userId: "user-1", quantity: 2 },
        ]);

        const mockPrisma = {
            booking: { findMany: mockFindMany },
        };

        const repository = new BookingRepository(mockPrisma as any);
        const result = await repository.getUserBookings("user-1");

        expect(mockFindMany).toHaveBeenCalledWith({
            where: { userId: "user-1" },
            include: { event: true },
            orderBy: { createdAt: "desc" },
        });

        expect(result).toHaveLength(1);
    });

    it("should retrieve a booking by ID", async () => {
        const mockFindUnique = jest.fn().mockResolvedValue({
            id: "booking-1",
            userId: "user-1",
        });

        const mockPrisma = {
            booking: { findUnique: mockFindUnique },
        };

        const repository = new BookingRepository(mockPrisma as any);
        const result = await repository.getBooking("booking-1");

        expect(mockFindUnique).toHaveBeenCalledWith({
            where: { id: "booking-1" },
        });

        expect(result?.id).toBe("booking-1");
    });
    it("should mark a booking as cancelled", async () => {
        const mockUpdate = jest.fn().mockResolvedValue({
            id: "booking-1",
            status: "CANCELLED",
        });

        const mockPrisma = {
            booking: { update: mockUpdate },
        };

        const repository = new BookingRepository(mockPrisma as any);

        const result = await repository.cancelBooking("booking-1");

        expect(mockUpdate).toHaveBeenCalledWith({
            where: { id: "booking-1" },
            data: { status: "CANCELLED" },
        });

        expect(result.status).toBe("CANCELLED");
    });

    it("should restore available seats", async () => {
        const mockUpdate = jest.fn().mockResolvedValue({
            id: "event-1",
            availableSeats: 10,
        });

        const mockPrisma = {
            event: { update: mockUpdate },
        };

        const repository = new BookingRepository(mockPrisma as any);

        await repository.restoreSeats("event-1", 2);

        expect(mockUpdate).toHaveBeenCalledWith({
            where: { id: "event-1" },
            data: {
                availableSeats: { increment: 2 },
            },
        });
    });
});