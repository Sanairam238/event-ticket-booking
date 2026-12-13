
import { createNewEvent } from "../../src/services/event.integration";

jest.mock("../../src/config/prisma", () => ({
    prisma: {},
}));

jest.mock("../../src/repositories/event.repository", () => ({
    EventRepository: jest.fn().mockImplementation(() => ({
        findByCode: jest.fn().mockResolvedValue(null),
        createEvent: jest.fn().mockImplementation(async (data) => ({
            id: "event-1",
            ...data,
        })),
    })),
}));

describe("Event Integration", () => {
    it("should create an event through the integration layer", async () => {
        const result = await createNewEvent({
            name: "Tech Conference",
            description: "Technology conference",
            venue: "Bangalore",
            category: "Technology",
            date: new Date("2027-06-15T10:00:00"),
            price: 500,
            totalSeats: 100,
        });

        expect(result.name).toBe("Tech Conference");
        expect(result.availableSeats).toBe(100);
        expect(result.code).toMatch(/^EVT-/);
    });
});
