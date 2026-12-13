import bookingRoutes from "./routes/booking.routes";
import express from "express";
import authRoutes from "./routes/auth.routes";
import eventRoutes from "./routes/event.routes";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/bookings", bookingRoutes);

export default app;