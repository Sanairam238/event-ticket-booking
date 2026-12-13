import request from "supertest";
import app from "../../src/app";

jest.mock("../../src/services/auth.integration", () => ({
    register: jest.fn(),
    login: jest.fn(),
}));

import { register } from "../../src/services/auth.integration";

const mockedRegister = jest.mocked(register);

describe("POST /api/auth/register", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("should reject registration with invalid email", async () => {
        mockedRegister.mockRejectedValue(
            new Error("Invalid email address")
        );

        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Sana",
                email: "invalid-email",
                password: "SecurePass123!",
            });

        expect(response.status).toBe(400);
    });

    it("should reject registration when password is missing", async () => {
        mockedRegister.mockRejectedValue(
            new Error("Password is required")
        );

        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Sana",
                email: "sana@example.com",
                password: "",
            });

        expect(response.status).toBe(400);
    });

    it("should register a user successfully", async () => {
        mockedRegister.mockResolvedValue({
            id: "user-1",
            name: "Sana",
            email: "sana@example.com",
            password: "hashed-password",
            role: "CUSTOMER",
        });

        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Sana",
                email: "sana@example.com",
                password: "SecurePass123!",
            });

        expect(response.status).toBe(201);
        expect(response.body.user.email).toBe("sana@example.com");
        expect(response.body.user.password).toBeUndefined();
    });
    it("should reject duplicate email registration", async () => {
        mockedRegister.mockRejectedValue(
            new Error("Email already registered")
        );

        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Sana",
                email: "sana@example.com",
                password: "SecurePass123!",
            });

        expect(response.status).toBe(409);
    });
    it("should login successfully with valid credentials", async () => {
        const { login } = require("../../src/services/auth.integration");

        jest.mocked(login).mockResolvedValue({
            user: {
                id: "user-1",
                name: "Sana",
                email: "sana@example.com",
                role: "CUSTOMER",
            },
            token: "test-jwt-token",
        });

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "sana@example.com",
                password: "SecurePass123!",
            });

        expect(response.status).toBe(200);
        expect(response.body.token).toBe("test-jwt-token");
        expect(response.body.user.password).toBeUndefined();
    });

    it("should reject login with invalid credentials", async () => {
        const { login } = require("../../src/services/auth.integration");

        jest.mocked(login).mockRejectedValue(
            new Error("Invalid email or password")
        );

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "sana@example.com",
                password: "WrongPassword",
            });

        expect(response.status).toBe(401);
    });
});