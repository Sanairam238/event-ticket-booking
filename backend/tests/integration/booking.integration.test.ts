import { createBooking } from "../../src/services/booking.integration";

jest.mock("../../src/config/prisma", () => ({
    prisma: {
        $transaction: jest.fn(async (callback) =>
            callback({
                event: {
                    findUnique: jest.fn().mockResolvedValue({
                        id: "event-1",
                        price: 500,
                        availableSeats: 10,
                        date: new Date("2027-06-15"),
                    }),
                    updateMany: jest.fn().mockResolvedValue({ count: 1 }),
                },
                booking: {
                    create: jest.fn().mockResolvedValue({
                        id: "booking-1",
                        quantity: 2,
                        ticketPrice: 500,
                        status: "CONFIRMED",
                    }),
                },
            })
        ),
    },
}));

describe("Booking Integration", () => {
    it("should create a booking through the transaction", async () => {
        const result = await createBooking("user-1", "event-1", 2);

        expect(result.quantity).toBe(2);
        expect(result.ticketPrice).toBe(500);
        expect(result.status).toBe("CONFIRMED");
    });
});