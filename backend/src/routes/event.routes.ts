
import { Router } from "express";
import { createNewEvent } from "../services/event.integration";
import { authMiddleware } from "../middleware/auth.middleware";
import { adminMiddleware } from "../middleware/admin.middleware";

const router = Router();

router.post(
    "/",
    authMiddleware,
    adminMiddleware,
    async (req, res) => {
        try {
            const event = await createNewEvent({
                ...req.body,
                date: new Date(req.body.date),
            });

            return res.status(201).json({
                message: "Event created successfully",
                event,
            });
        } catch (error) {
            console.error("EVENT CREATION ERROR:", error);
            const message =
                error instanceof Error ? error.message : "Event creation failed";

            if (
                message === "Event date cannot be in the past" ||
                message === "Total seats must be a positive number" ||
                message === "Price cannot be negative"
            ) {
                return res.status(400).json({ message });
            }

            return res.status(500).json({
                message: "Internal server error",
            });
        }
    }
);

export default router;
