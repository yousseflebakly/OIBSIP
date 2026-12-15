import { Router } from "express";
import { rateLimit } from "express-rate-limit";

import {
  authenticate,
  authorize,
} from "../middlewares/auth.middleware.js";

import {
  getPaymentConfigController,
  initiatePaymentController,
  completeMockPaymentController,
  verifyPaymentController,
} from "../controllers/payment.controller.js";

import {
  paymentMode,
} from "../config/payment.config.js";

const router = Router();

const paymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message:
      "Too many payment requests. Please try again later.",
  },
});

router.use(
  authenticate,
  authorize("user")
);

router.get(
  "/config",
  getPaymentConfigController
);

router.post(
  "/initiate",
  paymentLimiter,
  initiatePaymentController
);

if (paymentMode === "mock") {
  router.post(
    "/mock/complete",
    paymentLimiter,
    completeMockPaymentController
  );
}

if (paymentMode === "razorpay") {
  router.post(
    "/verify",
    paymentLimiter,
    verifyPaymentController
  );
}

export default router;