
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { authMiddleware } from "../../src/middleware/auth.middleware";

dotenv.config();

describe("Authentication Middleware", () => {
    let req: Partial<Request>;
    let res: Partial<Response>;
    let next: jest.Mock;

    beforeEach(() => {
        req = {
            headers: {},
        };

        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn(),
        };

        next = jest.fn();
    });

    it("should reject requests without an authorization header", () => {
        authMiddleware(
            req as Request,
            res as Response,
            next as NextFunction
        );

        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
    });

    it("should reject requests with an invalid token", () => {
        req.headers = {
            authorization: "Bearer invalid-token",
        };

        authMiddleware(
            req as Request,
            res as Response,
            next as NextFunction
        );

        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
    });

    it("should reject requests with an incorrect authorization format", () => {
        req.headers = {
            authorization: "invalid-format",
        };

        authMiddleware(
            req as Request,
            res as Response,
            next as NextFunction
        );

        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
    });

    it("should allow requests with a valid JWT token", () => {
        const token = jwt.sign(
            {
                id: "user-1",
                email: "user@example.com",
                role: "CUSTOMER",
            },
            process.env.JWT_SECRET!,
            { expiresIn: "1h" }
        );

        req.headers = {
            authorization: `Bearer ${token}`,
        };

        authMiddleware(
            req as Request,
            res as Response,
            next as NextFunction
        );

        expect(next).toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
    });
});
