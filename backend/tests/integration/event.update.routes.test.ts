
import request from "supertest";
import app from "../../src/app";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import {
    updateExistingEvent,
    deleteExistingEvent,
    addSeatsToEvent,
} from "../../src/services/event.integration";

dotenv.config();

jest.mock("../../src/services/event.integration", () => ({
    createNewEvent: jest.fn(),
    getAllUpcomingEvents: jest.fn(),
    searchAvailableEvents: jest.fn(),
    updateExistingEvent: jest.fn(),
    deleteExistingEvent: jest.fn(),
    addSeatsToEvent: jest.fn(),
}));

const mockedUpdateEvent = jest.mocked(updateExistingEvent);

describe("PUT /api/events/:id", () => {
    it("should reject unauthenticated update requests", async () => {
        const response = await request(app)
            .put("/api/events/event-1")
            .send({ name: "Updated Conference" });

        expect(response.status).toBe(401);
    });

    it("should reject update requests from customers", async () => {
        const token = jwt.sign(
            {
                id: "user-1",
                email: "customer@example.com",
                role: "CUSTOMER",
            },
            process.env.JWT_SECRET!
        );

        const response = await request(app)
            .put("/api/events/event-1")
            .set("Authorization", `Bearer ${token}`)
            .send({ name: "Updated Conference" });

        expect(response.status).toBe(403);
    });

    it("should allow admins to update events", async () => {
        const token = jwt.sign(
            {
                id: "admin-1",
                email: "admin@example.com",
                role: "ADMIN",
            },
            process.env.JWT_SECRET!
        );

        mockedUpdateEvent.mockResolvedValue({
            id: "event-1",
            name: "Updated Conference",
        } as any);

        const response = await request(app)
            .put("/api/events/event-1")
            .set("Authorization", `Bearer ${token}`)
            .send({ name: "Updated Conference" });

        expect(response.status).toBe(200);
        expect(response.body.event.name).toBe("Updated Conference");
    });
});
const mockedDeleteEvent = jest.mocked(deleteExistingEvent);

describe("DELETE /api/events/:id", () => {
    it("should reject unauthenticated delete requests", async () => {
        const response = await request(app)
            .delete("/api/events/event-1");

        expect(response.status).toBe(401);
    });

    it("should reject delete requests from customers", async () => {
        const token = jwt.sign(
            {
                id: "user-1",
                email: "customer@example.com",
                role: "CUSTOMER",
            },
            process.env.JWT_SECRET!
        );

        const response = await request(app)
            .delete("/api/events/event-1")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(403);
    });

    it("should allow admins to delete events", async () => {
        const token = jwt.sign(
            {
                id: "admin-1",
                email: "admin@example.com",
                role: "ADMIN",
            },
            process.env.JWT_SECRET!
        );

        mockedDeleteEvent.mockResolvedValue({
            id: "event-1",
            name: "Tech Conference",
        } as any);

        const response = await request(app)
            .delete("/api/events/event-1")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.message).toBe("Event deleted successfully");
    });
});
const mockedAddSeats = jest.mocked(addSeatsToEvent);

describe("POST /api/events/:id/seats", () => {
    it("should reject unauthenticated requests", async () => {
        const response = await request(app)
            .post("/api/events/event-1/seats")
            .send({ seats: 20 });

        expect(response.status).toBe(401);
    });

    it("should reject requests from customers", async () => {
        const token = jwt.sign(
            {
                id: "user-1",
                email: "customer@example.com",
                role: "CUSTOMER",
            },
            process.env.JWT_SECRET!
        );

        const response = await request(app)
            .post("/api/events/event-1/seats")
            .set("Authorization", `Bearer ${token}`)
            .send({ seats: 20 });

        expect(response.status).toBe(403);
    });

    it("should allow admins to add seats", async () => {
        const token = jwt.sign(
            {
                id: "admin-1",
                email: "admin@example.com",
                role: "ADMIN",
            },
            process.env.JWT_SECRET!
        );

        mockedAddSeats.mockResolvedValue({
            id: "event-1",
            totalSeats: 120,
            availableSeats: 90,
        } as any);

        const response = await request(app)
            .post("/api/events/event-1/seats")
            .set("Authorization", `Bearer ${token}`)
            .send({ seats: 20 });

        expect(response.status).toBe(200);
        expect(response.body.event.totalSeats).toBe(120);
    });
});