import { Router } from "express";
import { authMiddleware } from "../middleware/auth.middleware";

import {
    createBooking,
    getMyBookings,
    cancelExistingBooking,
} from "../services/booking.integration";
const router = Router();

router.post("/", authMiddleware, async (req, res) => {
    try {
        const { eventId, quantity } = req.body;
        const userId = (req as any).user.id;

        if (
            typeof eventId !== "string" ||
            !Number.isInteger(quantity) ||
            quantity <= 0
        ) {
            return res.status(400).json({
                message: "Invalid event ID or ticket quantity",
            });
        }

        const booking = await createBooking(userId, eventId, quantity);

        return res.status(201).json({
            message: "Tickets booked successfully",
            booking,
        });
    } catch (error) {
        const message = error instanceof Error
            ? error.message
            : "Booking failed";

        if (
            message === "Not enough seats available" ||
            message === "Cannot book tickets for past events" ||
            message === "Event not found"
        ) {
            return res.status(400).json({ message });
        }

        return res.status(500).json({
            message: "Internal server error",
        });
    }
});
router.get("/me", authMiddleware, async (req, res) => {
    try {
        const userId = (req as any).user.id;
        const bookings = await getMyBookings(userId);

        return res.status(200).json({ bookings });
    } catch (error) {
        return res.status(500).json({
            message: "Internal server error",
        });
    }
});

router.delete("/:id", authMiddleware, async (req, res) => {
    try {
        const userId = (req as any).user.id;

        const booking = await cancelExistingBooking(
            userId,
            req.params.id
        );

        return res.status(200).json({
            message: "Booking cancelled successfully",
            booking,
        });
    } catch (error) {
        const message = error instanceof Error
            ? error.message
            : "Cancellation failed";

        if (
            message === "Booking not found" ||
            message === "You cannot cancel this booking" ||
            message === "Booking already cancelled" ||
            message === "Cannot cancel booking after event has started"
        ) {
            return res.status(400).json({ message });
        }

        return res.status(500).json({
            message: "Internal server error",
        });
    }
});


export default router;