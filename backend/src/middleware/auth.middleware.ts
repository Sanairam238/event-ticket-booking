
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";



export function authMiddleware(
    req: Request,
    res: Response,
    next: NextFunction
) {
    const JWT_SECRET = process.env.JWT_SECRET;
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Unauthorized: Token missing",
        });
    }

    const token = authHeader.split(" ")[1];

    if (!JWT_SECRET) {
        return res.status(500).json({
            message: "Server configuration error",
        });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        (req as any).user = decoded;
        return next();
    } catch {
        return res.status(401).json({
            message: "Unauthorized: Invalid token",
        });
    }
}
