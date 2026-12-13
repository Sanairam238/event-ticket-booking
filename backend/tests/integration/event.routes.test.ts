
import request from "supertest";
import app from "../../src/app";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

describe("Event Routes", () => {
    it("should reject unauthenticated event creation requests", async () => {
        const response = await request(app)
            .post("/api/events")
            .send({
                name: "Tech Conference",
                description: "Technology conference",
                venue: "Bangalore",
                category: "Technology",
                date: "2027-06-15T10:00:00.000Z",
                price: 500,
                totalSeats: 100,
            });

        expect(response.status).toBe(401);
    });

    it("should reject event creation by customers", async () => {
        const token = jwt.sign(
            {
                id: "user-1",
                email: "customer@example.com",
                role: "CUSTOMER",
            },
            process.env.JWT_SECRET!
        );

        const response = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${token}`)
            .send({
                name: "Tech Conference",
                description: "Technology conference",
                venue: "Bangalore",
                category: "Technology",
                date: "2027-06-15T10:00:00.000Z",
                price: 500,
                totalSeats: 100,
            });

        expect(response.status).toBe(403);
    });

    it("should allow admins to create events", async () => {
        const token = jwt.sign(
            {
                id: "admin-1",
                email: "admin@example.com",
                role: "ADMIN",
            },
            process.env.JWT_SECRET!
        );

        const response = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${token}`)
            .send({
                name: "Tech Conference",
                description: "Technology conference",
                venue: "Bangalore",
                category: "Technology",
                date: "2027-06-15T10:00:00.000Z",
                price: 500,
                totalSeats: 100,
            });

        expect(response.status).toBe(201);
        expect(response.body.event.name).toBe("Tech Conference");
        expect(response.body.event.availableSeats).toBe(100);
    });

});
