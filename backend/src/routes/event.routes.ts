
import { Router } from "express";
import {
    createNewEvent,
    getAllUpcomingEvents,
    searchAvailableEvents,
    updateExistingEvent,
    deleteExistingEvent,
    addSeatsToEvent,
} from "../services/event.integration";
import { authMiddleware } from "../middleware/auth.middleware";
import { adminMiddleware } from "../middleware/admin.middleware";

const router = Router();

router.get("/search", async (req, res) => {
    try {
        const { name, venue, category, date, minPrice, maxPrice } = req.query;

        const filters = {
            ...(typeof name === "string" && { name }),
            ...(typeof venue === "string" && { venue }),
            ...(typeof category === "string" && { category }),
            ...(typeof date === "string" && { date }),
            ...(minPrice !== undefined && { minPrice: Number(minPrice) }),
            ...(maxPrice !== undefined && { maxPrice: Number(maxPrice) }),
        };

        if (
            (filters.minPrice !== undefined && !Number.isFinite(filters.minPrice)) ||
            (filters.maxPrice !== undefined && !Number.isFinite(filters.maxPrice))
        ) {
            return res.status(400).json({
                message: "Invalid price filter",
            });
        }

        const events = await searchAvailableEvents(filters);

        return res.status(200).json({ events });
    } catch (error) {
        console.error("SEARCH EVENTS ERROR:", error);

        return res.status(500).json({
            message: "Internal server error",
        });
    }
});


router.get("/", async (req, res) => {
    try {
        const events = await getAllUpcomingEvents();

        return res.status(200).json({
            events,
        });
    } catch (error) {
        console.error("FETCH EVENTS ERROR:", error);

        return res.status(500).json({
            message: "Internal server error",
        });
    }
});

router.put(
    "/:id",
    authMiddleware,
    adminMiddleware,
    async (req, res) => {
        try {
            const event = await updateExistingEvent(
                req.params.id,
                {
                    ...req.body,
                    ...(req.body.date && {
                        date: new Date(req.body.date),
                    }),
                }
            );

            return res.status(200).json({
                message: "Event updated successfully",
                event,
            });
        } catch (error) {
            const message =
                error instanceof Error ? error.message : "Event update failed";

            if (
                message === "Event date cannot be in the past" ||
                message === "Price cannot be negative"
            ) {
                return res.status(400).json({ message });
            }

            return res.status(404).json({
                message: "Event not found",
            });
        }
    }
);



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
router.delete("/:id", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        await deleteExistingEvent(req.params.id);

        return res.status(200).json({
            message: "Event deleted successfully",
        });
    } catch (error) {
        return res.status(404).json({
            message: "Event not found",
        });
    }
});
router.post("/:id/seats", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const seats = Number(req.body.seats);

        if (!Number.isInteger(seats) || seats <= 0) {
            return res.status(400).json({
                message: "Seats must be a positive integer",
            });
        }

        const event = await addSeatsToEvent(req.params.id, seats);

        return res.status(200).json({
            message: "Seats added successfully",
            event,
        });
    } catch (error) {
        return res.status(404).json({
            message: "Event not found",
        });
    }
});
export default router;
