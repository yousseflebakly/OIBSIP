import { z } from "zod";

export const checkoutSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, "Please enter your full name")
    .max(100),

  phone: z
    .string()
    .trim()
    .regex(
      /^\+?[0-9]{10,15}$/,
      "Please enter a valid phone number"
    ),

  address: z
    .string()
    .trim()
    .min(10, "Please enter your full address")
    .max(250),

  city: z
    .string()
    .trim()
    .min(2, "Please enter your city")
    .max(100),

  postalCode: z
    .string()
    .trim()
    .regex(
      /^[0-9]{6}$/,
      "Please enter a valid 6-digit PIN code"
    ),

  notes: z
    .string()
    .trim()
    .max(500, "Notes must not exceed 500 characters")
    .optional(),
});

export type CheckoutFormData = z.infer<
  typeof checkoutSchema
>;