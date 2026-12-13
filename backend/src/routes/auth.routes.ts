import { Router } from "express";
import { register } from "../services/auth.integration";

const router = Router();

router.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const user = await register(name, email, password);

        const { password: _, ...safeUser } = user;

        return res.status(201).json({
            message: "User registered successfully",
            user: safeUser,
        });
    } catch (error) {
        const message =
            error instanceof Error ? error.message : "Registration failed";

        if (
            message === "Invalid email address" ||
            message === "Password is required"
        ) {
            return res.status(400).json({ message });
        }

        if (message === "Email already registered") {
            return res.status(409).json({ message });
        }

        return res.status(500).json({ message: "Internal server error" });
    }
});

export default router;