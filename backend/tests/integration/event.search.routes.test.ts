
import request from "supertest";
import app from "../../src/app";
import { searchAvailableEvents } from "../../src/services/event.integration";

jest.mock("../../src/services/event.integration", () => ({
    createNewEvent: jest.fn(),
    getAllUpcomingEvents: jest.fn(),
    searchAvailableEvents: jest.fn(),
}));

const mockedSearchEvents = jest.mocked(searchAvailableEvents);

describe("GET /api/events/search", () => {
    it("should search events by name", async () => {
        mockedSearchEvents.mockResolvedValue([
            {
                id: "event-1",
                name: "Tech Conference",
                venue: "Bangalore",
                category: "Technology",
                price: 500,
            },
        ] as any);

        const response = await request(app)
            .get("/api/events/search")
            .query({ name: "Tech" });

        expect(response.status).toBe(200);
        expect(response.body.events).toHaveLength(1);
        expect(response.body.events[0].name).toBe("Tech Conference");
    });

    it("should return an empty array when no matching events exist", async () => {
        mockedSearchEvents.mockResolvedValue([]);

        const response = await request(app)
            .get("/api/events/search")
            .query({ name: "Unknown" });

        expect(response.status).toBe(200);
        expect(response.body.events).toEqual([]);
    });
});
