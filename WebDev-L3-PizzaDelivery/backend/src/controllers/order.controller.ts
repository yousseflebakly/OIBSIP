import type {
  Response,
  NextFunction,
} from "express";

import type {
  AuthRequest,
} from "../middlewares/auth.middleware.js";

import {
  createOrderSchema,
} from "../validators/order.validator.js";

import {
  getUserOrders,
  getUserOrder,
  OrderError,
} from "../services/order.service.js";

import {
  createOrderOnce,
} from "../services/order-idempotency.service.js";

import {
  isValidIdempotencyKey,
} from "../utils/idempotency.js";

function handleOrderError(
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

export async function createOrderController(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Unauthorized",
      });

      return;
    }

    const idempotencyKey = req.get(
      "Idempotency-Key"
    );

    if (!isValidIdempotencyKey(idempotencyKey)) {
      res.status(400).json({
        success: false,
        message: "A valid Idempotency-Key is required",
      });

      return;
    }

    const result = createOrderSchema.safeParse(
      req.body
    );

    if (!result.success) {
      res.status(400).json({
        success: false,
        message: "Invalid order details",
        errors: result.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });

      return;
    }

    const order = await createOrderOnce(
      req.user.userId,
      result.data,
      idempotencyKey.toLowerCase()
    );

    res.status(201).json({
      success: true,
      message: "Order created successfully",
      data: order,
    });
  } catch (error) {
    handleOrderError(error, res, next);
  }
}

export async function getOrdersController(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Unauthorized",
      });

      return;
    }

    const orders = await getUserOrders(
      req.user.userId
    );

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    handleOrderError(error, res, next);
  }
}

export async function getOrderController(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Unauthorized",
      });

      return;
    }

    const orderId = req.params.orderId;

    if (typeof orderId !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });

      return;
    }

    const order = await getUserOrder(
      req.user.userId,
      orderId
    );

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    handleOrderError(error, res, next);
  }
}