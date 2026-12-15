import { Router } from "express";
import { rateLimit } from "express-rate-limit";

import {
  authenticate,
  authorize,
} from "../middlewares/auth.middleware.js";

import {
  createOrderController,
  getOrdersController,
  getOrderController,
} from "../controllers/order.controller.js";

const router = Router();

const createOrderLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many order requests. Try again later.",
  },
});

router.use(authenticate, authorize("user"));

router.post(
  "/",
  createOrderLimiter,
  createOrderController
);

router.get("/", getOrdersController);

router.get("/:orderId", getOrderController);

export default router;