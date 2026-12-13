
import { createEvent } from "../../src/services/event.service";

describe("Event Service", () => {
    const mockDependencies = {
        generateCode: jest.fn().mockReturnValue("EVT001"),
        findByCode: jest.fn().mockResolvedValue(null),
        createEvent: jest.fn().mockImplementation(async (data) => ({
            id: "event-1",
            ...data,
        })),
    };

    const validEvent = {
        name: "Tech Conference",
        description: "Technology conference",
        venue: "Bangalore",
        category: "Technology",
        date: new Date("2027-06-15T10:00:00"),
        price: 500,
        totalSeats: 100,
    };

    beforeEach(() => {
        jest.clearAllMocks();
        mockDependencies.findByCode.mockResolvedValue(null);
        mockDependencies.generateCode.mockReturnValue("EVT001");
    });

    it("should create an event with valid details", async () => {
        const result = await createEvent(validEvent, mockDependencies);

        expect(result.name).toBe("Tech Conference");
        expect(result.code).toBe("EVT001");
        expect(result.availableSeats).toBe(100);
        expect(mockDependencies.createEvent).toHaveBeenCalled();
    });

    it("should reject events with past dates", async () => {
        const pastEvent = {
            ...validEvent,
            date: new Date("2020-01-01T10:00:00"),
        };

        await expect(
            createEvent(pastEvent, mockDependencies)
        ).rejects.toThrow("Event date cannot be in the past");
    });

    it("should reject events with zero or negative seats", async () => {
        const invalidEvent = {
            ...validEvent,
            totalSeats: 0,
        };

        await expect(
            createEvent(invalidEvent, mockDependencies)
        ).rejects.toThrow("Total seats must be a positive number");
    });

    it("should reject events with negative ticket prices", async () => {
        const invalidEvent = {
            ...validEvent,
            price: -100,
        };

        await expect(
            createEvent(invalidEvent, mockDependencies)
        ).rejects.toThrow("Price cannot be negative");
    });
});
