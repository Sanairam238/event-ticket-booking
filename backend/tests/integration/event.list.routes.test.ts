
import request from "supertest";
import app from "../../src/app";
import { getAllUpcomingEvents } from "../../src/services/event.integration";

jest.mock("../../src/services/event.integration", () => ({
    createNewEvent: jest.fn(),
    getAllUpcomingEvents: jest.fn(),
}));

const mockedGetUpcomingEvents = jest.mocked(getAllUpcomingEvents);

describe("GET /api/events", () => {
    it("should return all upcoming events", async () => {
        mockedGetUpcomingEvents.mockResolvedValue([
            {
                id: "event-1",
                code: "EVT001",
                name: "Tech Conference",
                venue: "Bangalore",
                category: "Technology",
                date: new Date("2027-06-15"),
                price: 500,
                totalSeats: 100,
                availableSeats: 100,
            },
        ] as any);

        const response = await request(app).get("/api/events");

        expect(response.status).toBe(200);
        expect(response.body.events).toHaveLength(1);
        expect(response.body.events[0].name).toBe("Tech Conference");
    });

    it("should return an empty array when no events exist", async () => {
        mockedGetUpcomingEvents.mockResolvedValue([]);

        const response = await request(app).get("/api/events");

        expect(response.status).toBe(200);
        expect(response.body.events).toEqual([]);
    });
});
