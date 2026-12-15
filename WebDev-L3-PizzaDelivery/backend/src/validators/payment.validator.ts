import { z } from "zod";

export const orderIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid order ID");

export const initiatePaymentSchema = z.strictObject({
  orderId: orderIdSchema,
});

export const verifyPaymentSchema = z.strictObject({
  orderId: orderIdSchema,

  razorpayOrderId: z
    .string()
    .regex(/^order_[a-zA-Z0-9]+$/),

  razorpayPaymentId: z
    .string()
    .regex(/^pay_[a-zA-Z0-9]+$/),

  razorpaySignature: z
    .string()
    .regex(/^[a-fA-F0-9]{64}$/),
});

export const mockPaymentSchema = z.strictObject({
  orderId: orderIdSchema,

  outcome: z.enum([
    "success",
    "failed",
    "cancelled",
  ]),
});

export type InitiatePaymentInput = z.infer<
  typeof initiatePaymentSchema
>;

export type VerifyPaymentInput = z.infer<
  typeof verifyPaymentSchema
>;

export type MockPaymentInput = z.infer<
  typeof mockPaymentSchema
>;