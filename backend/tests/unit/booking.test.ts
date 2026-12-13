import { bookTickets } from "../../src/services/booking.service";

describe("Booking Service", () => {
    it("should successfully book tickets", async () => {
        const mockCreateBooking = jest.fn().mockResolvedValue({
            id: "booking-1",
            userId: "user-1",
            eventId: "event-1",
            quantity: 2,
            ticketPrice: 500,
            status: "CONFIRMED",
        });

        const mockGetEvent = jest.fn().mockResolvedValue({
            id: "event-1",
            price: 500,
            availableSeats: 10,
            date: new Date("2027-06-15"),
        });

        const result = await bookTickets(
            "user-1",
            "event-1",
            2,
            {
                getEvent: mockGetEvent,
                createBooking: mockCreateBooking,
                decreaseSeats: jest.fn().mockResolvedValue({ count: 1 }),
            }
        );

        expect(result.quantity).toBe(2);
        expect(result.ticketPrice).toBe(500);
        expect(mockCreateBooking).toHaveBeenCalled();
    });
    it("should reject booking when seats are insufficient", async () => {
        await expect(
            bookTickets("user-1", "event-1", 5, {
                getEvent: jest.fn().mockResolvedValue({
                    id: "event-1",
                    price: 500,
                    availableSeats: 2,
                    date: new Date("2027-06-15"),
                }),
                createBooking: jest.fn(),
                decreaseSeats: jest.fn(),
            })
        ).rejects.toThrow("Not enough seats available");
    });

    it("should reject zero or negative ticket quantities", async () => {
        const mockGetEvent = jest.fn();

        await expect(
            bookTickets("user-1", "event-1", 0, {
                getEvent: mockGetEvent,
                createBooking: jest.fn(),
                decreaseSeats: jest.fn(),
            })
        ).rejects.toThrow("Ticket quantity must be a positive integer");

        expect(mockGetEvent).not.toHaveBeenCalled();
    });
    it("should reject booking if seats become unavailable", async () => {
        const mockCreateBooking = jest.fn();

        await expect(
            bookTickets("user-1", "event-1", 2, {
                getEvent: jest.fn().mockResolvedValue({
                    id: "event-1",
                    price: 500,
                    availableSeats: 5,
                    date: new Date("2027-06-15"),
                }),
                decreaseSeats: jest.fn().mockResolvedValue({ count: 0 }),
                createBooking: mockCreateBooking,
            })
        ).rejects.toThrow("Not enough seats available");

        expect(mockCreateBooking).not.toHaveBeenCalled();
    });
});