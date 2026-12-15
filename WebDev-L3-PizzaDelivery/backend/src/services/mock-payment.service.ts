import mongoose from "mongoose";

import { Order } from "../models/order.model.js";

import {
  InventoryReservation,
} from "../models/inventory-reservation.model.js";

import {
  paymentMode,
} from "../config/payment.config.js";

import {
  reserveInventory,
  consumeInventory,
  releaseInventory,
} from "./inventory-reservation.service.js";

import { OrderError } from "./order.service.js";

type MockOutcome =
  | "success"
  | "failed"
  | "cancelled";

function ensureMockMode() {
  if (paymentMode !== "mock") {
    throw new OrderError(
      "Mock payments are disabled",
      403
    );
  }
}

export async function initiateMockPayment(
  orderId: string,
  userId: string
) {
  ensureMockMode();

  const order = await Order.findOneAndUpdate(
    {
      _id: orderId,
      user: userId,
      status: "pending",
      paymentStatus: "pending",
      razorpayOrderId: { $exists: false },
      $or: [
        { paymentMode: "mock" },
        { paymentMode: { $exists: false } },
      ],
    },
    {
      $set: { paymentMode: "mock" },
    },
    { new: true }
  );

  if (!order) {
    throw new OrderError(
      "Order is unavailable for mock payment",
      409
    );
  }

  const reservation = await reserveInventory(
    orderId,
    userId
  );

  return {
    mode: "mock" as const,
    orderId: order._id.toString(),
    amount: order.total,
    currency: order.currency,
    expiresAt: reservation.expiresAt,
    message: "Demo payment only. No real money charged.",
  };
}

export async function completeMockPayment(
  orderId: string,
  userId: string,
  outcome: MockOutcome
) {
  ensureMockMode();

  return mongoose.connection.transaction(
    async (session) => {
      const order = await Order.findOne({
        _id: orderId,
        user: userId,
        paymentMode: "mock",
        razorpayOrderId: { $exists: false },
      }).session(session);

      if (!order) {
        throw new OrderError(
          "Mock payment order not found",
          404
        );
      }

      if (order.paymentStatus === "paid") {
        return order;
      }

      if (
        order.status !== "pending" ||
        order.paymentStatus !== "pending"
      ) {
        throw new OrderError(
          "Order is no longer payable",
          409
        );
      }

      const reservation =
        await InventoryReservation.findOne({
          orderId: order._id,
          status: "reserved",
        }).session(session);

      if (!reservation) {
        throw new OrderError(
          "Active inventory reservation not found",
          409
        );
      }

      const expired =
        reservation.expiresAt.getTime() <= Date.now();

      if (expired || outcome !== "success") {
        await releaseInventory(
          orderId,
          session
        );

        order.status = "cancelled";
        order.paymentStatus = "failed";

        await order.save({ session });

        return order;
      }

      await consumeInventory(
        orderId,
        session
      );

      order.paymentStatus = "paid";
      order.status = "received";
      order.paidAt = new Date();

      await order.save({ session });

      return order;
    }
  );
}