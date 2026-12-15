import type {
  Response,
  NextFunction,
} from "express";

import type {
  AuthRequest,
} from "../middlewares/auth.middleware.js";

import {
  initiatePaymentSchema,
  verifyPaymentSchema,
  mockPaymentSchema,
} from "../validators/payment.validator.js";

import {
  getPaymentConfiguration,
  initiatePayment,
} from "../services/payment.service.js";

import {
  completeMockPayment,
} from "../services/mock-payment.service.js";

import {
  verifyRazorpayPayment,
} from "../services/razorpay-payment.service.js";

import { OrderError } from "../services/order.service.js";

function handlePaymentError(
  error: unknown,
  res: Response,
  next: NextFunction
) {
  if (error instanceof OrderError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });

    return;
  }

  next(error);
}

export function getPaymentConfigController(
  _req: AuthRequest,
  res: Response
) {
  res.status(200).json({
    success: true,
    data: getPaymentConfiguration(),
  });
}

export async function initiatePaymentController(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.user) {
      throw new OrderError("Unauthorized", 401);
    }

    const result = initiatePaymentSchema.safeParse(
      req.body
    );

    if (!result.success) {
      throw new OrderError(
        "Invalid payment details",
        400
      );
    }

    const payment = await initiatePayment(
      result.data.orderId,
      req.user.userId
    );

    res.status(200).json({
      success: true,
      data: payment,
    });
  } catch (error) {
    handlePaymentError(error, res, next);
  }
}

export async function completeMockPaymentController(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.user) {
      throw new OrderError("Unauthorized", 401);
    }

    const result = mockPaymentSchema.safeParse(
      req.body
    );

    if (!result.success) {
      throw new OrderError(
        "Invalid mock payment details",
        400
      );
    }

    const order = await completeMockPayment(
      result.data.orderId,
      req.user.userId,
      result.data.outcome
    );

    res.status(200).json({
      success: true,
      message:
        order.paymentStatus === "paid"
          ? "Demo payment completed successfully"
          : "Demo payment was not completed",
      data: order,
    });
  } catch (error) {
    handlePaymentError(error, res, next);
  }
}

export async function verifyPaymentController(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.user) {
      throw new OrderError("Unauthorized", 401);
    }

    const result = verifyPaymentSchema.safeParse(
      req.body
    );

    if (!result.success) {
      throw new OrderError(
        "Invalid payment verification details",
        400
      );
    }

    const order = await verifyRazorpayPayment(
      req.user.userId,
      result.data
    );

    res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      data: order,
    });
  } catch (error) {
    handlePaymentError(error, res, next);
  }
}