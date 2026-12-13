import { cancelBooking } from "../../src/services/booking.service";

describe("Cancel Booking", () => {
    it("should cancel a booking and restore seats", async () => {
        const mockGetBooking = jest.fn().mockResolvedValue({
            id: "booking-1",
            userId: "user-1",
            eventId: "event-1",
            quantity: 2,
            status: "CONFIRMED",
            event: {
                date: new Date("2027-06-15"),
            },
        });

        const mockCancel = jest.fn().mockResolvedValue({
            id: "booking-1",
            status: "CANCELLED",
        });

        const mockRestoreSeats = jest.fn();

        await cancelBooking("user-1", "booking-1", {
            getBooking: mockGetBooking,
            cancel: mockCancel,
            restoreSeats: mockRestoreSeats,
        });

        expect(mockCancel).toHaveBeenCalledWith("booking-1");
        expect(mockRestoreSeats).toHaveBeenCalledWith("event-1", 2);
    });
    it("should reject cancellation by another user", async () => {
        await expect(
            cancelBooking("user-2", "booking-1", {
                getBooking: jest.fn().mockResolvedValue({
                    id: "booking-1",
                    userId: "user-1",
                    eventId: "event-1",
                    quantity: 2,
                    status: "CONFIRMED",
                    event: { date: new Date("2027-06-15") },
                }),
                cancel: jest.fn(),
                restoreSeats: jest.fn(),
            })
        ).rejects.toThrow("You cannot cancel this booking");
    });

    it("should reject an already cancelled booking", async () => {
        await expect(
            cancelBooking("user-1", "booking-1", {
                getBooking: jest.fn().mockResolvedValue({
                    id: "booking-1",
                    userId: "user-1",
                    eventId: "event-1",
                    quantity: 2,
                    status: "CANCELLED",
                    event: { date: new Date("2027-06-15") },
                }),
                cancel: jest.fn(),
                restoreSeats: jest.fn(),
            })
        ).rejects.toThrow("Booking already cancelled");
    });
});
