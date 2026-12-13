
import { Request, Response, NextFunction } from "express";
import { adminMiddleware } from "../../src/middleware/admin.middleware";

describe("Admin Authorization Middleware", () => {
    let req: any;
    let res: Partial<Response>;
    let next: jest.Mock;

    beforeEach(() => {
        req = {};
        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn(),
        };
        next = jest.fn();
    });

    it("should reject requests from unauthenticated users", () => {
        adminMiddleware(
            req as Request,
            res as Response,
            next as NextFunction
        );

        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
    });

    it("should reject requests from customers", () => {
        req.user = {
            id: "user-1",
            email: "customer@example.com",
            role: "CUSTOMER",
        };

        adminMiddleware(
            req as Request,
            res as Response,
            next as NextFunction
        );

        expect(res.status).toHaveBeenCalledWith(403);
        expect(next).not.toHaveBeenCalled();
    });

    it("should allow requests from admins", () => {
        req.user = {
            id: "admin-1",
            email: "admin@example.com",
            role: "ADMIN",
        };

        adminMiddleware(
            req as Request,
            res as Response,
            next as NextFunction
        );

        expect(next).toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
    });
});
