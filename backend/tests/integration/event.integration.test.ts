
import {
    createNewEvent,
    deleteExistingEvent,
    addSeatsToEvent,
} from "../../src/services/event.integration";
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
        deleteEvent: jest.fn().mockResolvedValue({
            id: "event-1",
            name: "Tech Conference",
        }),
        addSeats: jest.fn().mockResolvedValue({
            id: "event-1",
            totalSeats: 120,
            availableSeats: 90,
        }),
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
    it("should delete an event through the integration layer", async () => {
        const result = await deleteExistingEvent("event-1");

        expect(result.id).toBe("event-1");
        expect(result.name).toBe("Tech Conference");
    });
    it("should add seats through the integration layer", async () => {
        const result = await addSeatsToEvent("event-1", 20);

        expect(result.id).toBe("event-1");
        expect(result.totalSeats).toBe(120);
        expect(result.availableSeats).toBe(90);
    });
});
