import request from "supertest";
import app from "../../src/app";
import jwt from "jsonwebtoken";
import dotenv from "dotenv"; import {
    createBooking,
    getMyBookings,
    cancelExistingBooking,
} from "../../src/services/booking.integration"; import { createBooking } from "../../src/services/booking.integration";

dotenv.config();

jest.mock("../../src/services/booking.integration", () => ({
    createBooking: jest.fn(),
    getMyBookings: jest.fn(),
    cancelExistingBooking: jest.fn(),
}));

describe("POST /api/bookings", () => {
    it("should reject unauthenticated booking requests", async () => {
        const response = await request(app)
            .post("/api/bookings")
            .send({ eventId: "event-1", quantity: 2 });

        expect(response.status).toBe(401);
    });

    it("should allow customers to book tickets", async () => {
        const token = jwt.sign(
            {
                id: "user-1",
                email: "customer@example.com",
                role: "CUSTOMER",
            },
            process.env.JWT_SECRET!
        );

        jest.mocked(createBooking).mockResolvedValue({
            id: "booking-1",
            quantity: 2,
            ticketPrice: 500,
            status: "CONFIRMED",
        } as any);

        const response = await request(app)
            .post("/api/bookings")
            .set("Authorization", `Bearer ${token}`)
            .send({ eventId: "event-1", quantity: 2 });

        expect(response.status).toBe(201);
        expect(response.body.booking.quantity).toBe(2);
    });
});
describe("GET /api/bookings/me", () => {
    it("should reject unauthenticated requests", async () => {
        const response = await request(app).get("/api/bookings/me");

        expect(response.status).toBe(401);
    });

    it("should return the customer's bookings", async () => {
        const token = jwt.sign(
            {
                id: "user-1",
                email: "customer@example.com",
                role: "CUSTOMER",
            },
            process.env.JWT_SECRET!
        );

        jest.mocked(getMyBookings).mockResolvedValue([
            {
                id: "booking-1",
                quantity: 2,
                status: "CONFIRMED",
            },
        ] as any);

        const response = await request(app)
            .get("/api/bookings/me")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.bookings).toHaveLength(1);
    });
});

describe("DELETE /api/bookings/:id", () => {
    it("should reject unauthenticated cancellation", async () => {
        const response = await request(app)
            .delete("/api/bookings/booking-1");

        expect(response.status).toBe(401);
    });

    it("should allow customers to cancel their bookings", async () => {
        const token = jwt.sign(
            {
                id: "user-1",
                email: "customer@example.com",
                role: "CUSTOMER",
            },
            process.env.JWT_SECRET!
        );

        jest.mocked(cancelExistingBooking).mockResolvedValue({
            id: "booking-1",
            status: "CANCELLED",
        } as any);

        const response = await request(app)
            .delete("/api/bookings/booking-1")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.booking.status).toBe("CANCELLED");
    });
});