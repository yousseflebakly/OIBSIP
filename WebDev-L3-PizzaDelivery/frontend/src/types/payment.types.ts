export type PaymentMode = "mock" | "razorpay";

export type MockPaymentOutcome =
  | "success"
  | "failed"
  | "cancelled";

export interface PaymentConfiguration {
  mode: PaymentMode;
  testMode: boolean;
}

interface BasePaymentSession {
  orderId: string;
  amount: number;
  currency: "INR";
  expiresAt: string;
}

export interface MockPaymentSession
  extends BasePaymentSession {
  mode: "mock";
  message: string;
}

export interface RazorpayPaymentSession
  extends BasePaymentSession {
  mode: "razorpay";
  razorpayOrderId: string;
  keyId: string;
}

export type PaymentSession =
  | MockPaymentSession
  | RazorpayPaymentSession;

export interface VerifyPaymentInput {
  orderId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

export interface PaymentResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}