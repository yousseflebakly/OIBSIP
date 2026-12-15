import { Order } from "../models/order.model.js";

import {
  paymentMode,
} from "../config/payment.config.js";

import {
  reconcileRazorpayPayment,
} from "./payment-reconciliation.service.js";

const INTERVAL_MS = 60 * 1000;

let timer: ReturnType<typeof setInterval> | null = null;
let isRunning = false;
let lastOrderId: string | null = null;

async function runReconciliation() {
  if (isRunning || paymentMode !== "razorpay") {
    return;
  }

  isRunning = true;

  try {
    const orders = await Order.find({
      paymentMode: "razorpay",
      paymentStatus: "pending",
      status: "pending",
      razorpayOrderId: { $exists: true },
      ...(lastOrderId
        ? { _id: { $gt: lastOrderId } }
        : {}),
    })
      .select("_id")
      .sort({ _id: 1 })
      .limit(20)
      .lean();

    if (orders.length === 0) {
      lastOrderId = null;
      return;
    }

    for (const order of orders) {
      const orderId = order._id.toString();

      try {
        const reconciled =
          await reconcileRazorpayPayment(orderId);

        if (reconciled) {
          console.log("Razorpay payment reconciled");
        }
      } catch {
        console.error("Payment reconciliation failed");
      }

      lastOrderId = orderId;
    }
  } catch {
    console.error("Payment reconciliation scheduler failed");
  } finally {
    isRunning = false;
  }
}

export function startPaymentReconciliationScheduler() {
  if (timer || paymentMode !== "razorpay") {
    return;
  }

  void runReconciliation();

  timer = setInterval(() => {
    void runReconciliation();
  }, INTERVAL_MS);

  timer.unref();

  console.log("Payment reconciliation scheduler started");
}

export function stopPaymentReconciliationScheduler() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}