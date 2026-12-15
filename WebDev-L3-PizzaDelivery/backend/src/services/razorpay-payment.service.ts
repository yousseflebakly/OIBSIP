import mongoose from "mongoose";

import { Order } from "../models/order.model.js";

import {
  paymentMode,
  razorpayClient,
  razorpayKeyId,
  razorpayKeySecret,
} from "../config/payment.config.js";

import {
  reserveInventory,
  consumeInventory,
} from "./inventory-reservation.service.js";

import {
  verifyPaymentSignature,
} from "../utils/payment-signature.js";

import { OrderError } from "./order.service.js";

const activePaymentRequests = new Set<string>();

function getRazorpayClient() {
  if (
    paymentMode !== "razorpay" ||
    !razorpayClient
  ) {
    throw new OrderError(
      "Razorpay payments are disabled",
      403
    );
  }

  return razorpayClient;
}

export async function initiateRazorpayPayment(
  orderId: string,
  userId: string
) {
  const client = getRazorpayClient();

  const lockKey = orderId.toLowerCase();

  if (activePaymentRequests.has(lockKey)) {
    throw new OrderError(
      "Payment initialization is already in progress. Please retry.",
      409
    );
  }

  activePaymentRequests.add(lockKey);

  try {
    const order = await Order.findOneAndUpdate(
      {
        _id: orderId,
        user: userId,
        status: "pending",
        paymentStatus: "pending",
        $or: [
          { paymentMode: "razorpay" },
          { paymentMode: { $exists: false } },
        ],
      },
      {
        $set: {
          paymentMode: "razorpay",
        },
      },
      { new: true }
    );

    if (!order) {
      throw new OrderError(
        "Order is unavailable for payment",
        409
      );
    }

    const reservation = await reserveInventory(
      orderId,
      userId
    );

    let gatewayOrderId = order.razorpayOrderId;

    if (!gatewayOrderId) {
      const gatewayOrder =
        await client.orders.create({
          amount: order.total,
          currency: order.currency,
          receipt: order._id.toString(),
          notes: {
            applicationOrderId:
              order._id.toString(),
          },
        });

      const updatedOrder =
        await Order.findOneAndUpdate(
          {
            _id: order._id,
            user: userId,
            status: "pending",
            paymentStatus: "pending",
            paymentMode: "razorpay",
            razorpayOrderId: {
              $exists: false,
            },
          },
          {
            $set: {
              razorpayOrderId: gatewayOrder.id,
            },
          },
          { new: true }
        );

      if (updatedOrder) {
        gatewayOrderId =
          updatedOrder.razorpayOrderId;
      } else {
        const existingOrder =
          await Order.findOne({
            _id: order._id,
            user: userId,
            status: "pending",
            paymentStatus: "pending",
            paymentMode: "razorpay",
          });

        gatewayOrderId =
          existingOrder?.razorpayOrderId;
      }
    }

    if (!gatewayOrderId) {
      throw new OrderError(
        "Unable to initialize payment",
        409
      );
    }

    return {
      mode: "razorpay" as const,
      orderId: order._id.toString(),
      razorpayOrderId: gatewayOrderId,
      keyId: razorpayKeyId,
      amount: order.total,
      currency: order.currency,
      expiresAt: reservation.expiresAt,
    };
  } finally {
    activePaymentRequests.delete(lockKey);
  }
}

interface VerifyPaymentInput {
  orderId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

export async function verifyRazorpayPayment(
  userId: string,
  input: VerifyPaymentInput
) {
  const client = getRazorpayClient();

  const order = await Order.findOne({
    _id: input.orderId,
    user: userId,
    paymentMode: "razorpay",
  });

  if (!order || !order.razorpayOrderId) {
    throw new OrderError(
      "Payment order not found",
      404
    );
  }

  if (
    order.razorpayOrderId !==
    input.razorpayOrderId
  ) {
    throw new OrderError(
      "Invalid payment order",
      400
    );
  }

  const validSignature =
    verifyPaymentSignature(
      order.razorpayOrderId,
      input.razorpayPaymentId,
      input.razorpaySignature,
      razorpayKeySecret
    );

  if (!validSignature) {
    throw new OrderError(
      "Invalid payment signature",
      400
    );
  }

  if (order.paymentStatus === "paid") {
    if (
      order.razorpayPaymentId !==
      input.razorpayPaymentId
    ) {
      throw new OrderError(
        "Order already paid",
        409
      );
    }

    return order;
  }

  const payment = await client.payments.fetch(
    input.razorpayPaymentId
  );

  if (
    payment.order_id !== order.razorpayOrderId ||
    Number(payment.amount) !== order.total ||
    payment.currency !== order.currency ||
    payment.status !== "captured"
  ) {
    throw new OrderError(
      "Payment has not been successfully captured",
      409
    );
  }

  return mongoose.connection.transaction(
    async (session) => {
      const currentOrder = await Order.findOne({
        _id: input.orderId,
        user: userId,
        paymentMode: "razorpay",
        razorpayOrderId:
          input.razorpayOrderId,
      }).session(session);

      if (!currentOrder) {
        throw new OrderError(
          "Order not found",
          404
        );
      }

      if (
        currentOrder.paymentStatus === "paid"
      ) {
        if (
          currentOrder.razorpayPaymentId !==
          input.razorpayPaymentId
        ) {
          throw new OrderError(
            "Order already paid",
            409
          );
        }

        return currentOrder;
      }

      if (
        currentOrder.status !== "pending" ||
        currentOrder.paymentStatus !== "pending"
      ) {
        throw new OrderError(
          "Payment requires reconciliation",
          409
        );
      }

      await consumeInventory(
        input.orderId,
        session
      );

      currentOrder.razorpayPaymentId =
        input.razorpayPaymentId;

      currentOrder.paymentStatus = "paid";
      currentOrder.status = "received";
      currentOrder.paidAt = new Date();

      await currentOrder.save({ session });

      return currentOrder;
    }
  );
}