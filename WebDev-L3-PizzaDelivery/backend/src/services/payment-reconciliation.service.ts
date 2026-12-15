import mongoose from "mongoose";

import { Order } from "../models/order.model.js";

import {
  paymentMode,
  razorpayClient,
} from "../config/payment.config.js";

import {
  consumeInventory,
} from "./inventory-reservation.service.js";

export async function findCapturedPayment(orderId: string) {
  if (paymentMode !== "razorpay" || !razorpayClient) {
    return null;
  }

  const order = await Order.findOne({
    _id: orderId,
    paymentMode: "razorpay",
    paymentStatus: "pending",
    status: "pending",
  });

  if (!order?.razorpayOrderId) {
    return null;
  }

  const payments = await razorpayClient.orders.fetchPayments(
    order.razorpayOrderId
  );

  return (
    payments.items.find(
      (payment) =>
        payment.status === "captured" &&
        payment.order_id === order.razorpayOrderId &&
        Number(payment.amount) === order.total &&
        payment.currency === order.currency
    ) ?? null
  );
}

export async function reconcileRazorpayPayment(
  orderId: string
): Promise<boolean> {
  const payment = await findCapturedPayment(orderId);

  if (!payment) {
    return false;
  }

  return mongoose.connection.transaction(async (session) => {
    const order = await Order.findOne({
      _id: orderId,
      paymentMode: "razorpay",
      paymentStatus: "pending",
      status: "pending",
      razorpayOrderId: payment.order_id,
    }).session(session);

    if (!order) {
      return false;
    }

    if (
      Number(payment.amount) !== order.total ||
      payment.currency !== order.currency
    ) {
      return false;
    }

    await consumeInventory(orderId, session);

    order.razorpayPaymentId = payment.id;
    order.paymentStatus = "paid";
    order.status = "received";
    order.paidAt = new Date();

    await order.save({ session });

    return true;
  });
}