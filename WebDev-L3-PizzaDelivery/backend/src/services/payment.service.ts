import {
  paymentMode,
} from "../config/payment.config.js";

import {
  initiateMockPayment,
} from "./mock-payment.service.js";

import {
  initiateRazorpayPayment,
} from "./razorpay-payment.service.js";

export function getPaymentConfiguration() {
  return {
    mode: paymentMode,
    testMode: true,
  };
}

export async function initiatePayment(
  orderId: string,
  userId: string
) {
  if (paymentMode === "mock") {
    return initiateMockPayment(
      orderId,
      userId
    );
  }

  return initiateRazorpayPayment(
    orderId,
    userId
  );
}