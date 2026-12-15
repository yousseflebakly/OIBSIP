import "dotenv/config";
import Razorpay from "razorpay";

export type PaymentMode = "mock" | "razorpay";

const mode = process.env.PAYMENT_MODE;

if (mode !== "mock" && mode !== "razorpay") {
  throw new Error("Invalid PAYMENT_MODE");
}

export const paymentMode: PaymentMode = mode;

export const razorpayKeyId =
  process.env.RAZORPAY_KEY_ID ?? "";

export const razorpayKeySecret =
  process.env.RAZORPAY_KEY_SECRET ?? "";

if (
  paymentMode === "razorpay" &&
  (
    !razorpayKeyId.startsWith("rzp_test_") ||
    !razorpayKeySecret
  )
) {
  throw new Error(
    "Valid Razorpay test credentials are required"
  );
}

export const razorpayClient =
  paymentMode === "razorpay"
    ? new Razorpay({
        key_id: razorpayKeyId,
        key_secret: razorpayKeySecret,
      })
    : null;