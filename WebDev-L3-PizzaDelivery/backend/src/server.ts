
import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import helmet from "helmet";

import { connectDB } from "./config/database.js";
import {
  startPaymentReconciliationScheduler,
} from "./services/payment-reconciliation-scheduler.service.js";
import authRoutes from "./routes/auth.routes.js";
import pizzaRoutes from "./routes/pizza.routes.js";
import ingredientRoutes from "./routes/ingredient.routes.js";
import orderRoutes from "./routes/order.routes.js";
import paymentRoutes from "./routes/payment.routes.js";
import adminRoutes from "./routes/admin.routes.js";

import { Order } from "./models/order.model.js";

import {
  InventoryReservation,
} from "./models/inventory-reservation.model.js";

import {
  LowStockAlert,
} from "./models/low-stock-alert.model.js";

import {
  startReservationScheduler,
} from "./services/reservation-scheduler.service.js";

import {
  startLowStockScheduler,
} from "./services/low-stock-scheduler.service.js";

const app = express();

const PORT = Number(process.env.PORT) || 5000;

app.use(helmet());

app.use(
  cors({
    origin:
      process.env.FRONTEND_URL ||
      "http://localhost:5173",

    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "Idempotency-Key",
    ],
  })
);

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/pizzas", pizzaRoutes);
app.use("/api/ingredients", ingredientRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/admin", adminRoutes);

app.get("/api/health", (_req, res) => {
  const isConnected =
    mongoose.connection.readyState === 1;

  res.status(isConnected ? 200 : 503).json({
    success: isConnected,
    message: "Pizza Delivery API is running",
    database: isConnected
      ? "connected"
      : "disconnected",
  });
});

app.use(
  (
    error: unknown,
    _req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    if (res.headersSent) {
      next(error);
      return;
    }

    console.error(
      "Unhandled request error:",
      error instanceof Error
        ? error.name
        : "UnknownError"
    );

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
);

const startServer = async () => {
  try {
    await connectDB();

    await Order.init();
    await InventoryReservation.init();
    await LowStockAlert.init();

    startReservationScheduler();
    startLowStockScheduler();
startPaymentReconciliationScheduler();
    app.listen(PORT, () => {
      console.log(
        `Server running on http://localhost:${PORT}`
      );
    });
  } catch (error) {
    console.error("Failed to start server:", error);

    process.exit(1);
  }
};

void startServer();
