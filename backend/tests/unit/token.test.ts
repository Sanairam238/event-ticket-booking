import dotenv from "dotenv";
dotenv.config();

import { generateToken } from "../../src/utils/token";
import jwt from "jsonwebtoken";

describe("JWT Token Utility", () => {
    it("should generate a valid JWT token", () => {
        const user = {
            id: "user-1",
            email: "sana@example.com",
            role: "CUSTOMER" as const,
        };

        const token = generateToken(user);

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET!
        ) as jwt.JwtPayload;

        expect(decoded.id).toBe(user.id);
        expect(decoded.email).toBe(user.email);
        expect(decoded.role).toBe(user.role);
    });
});