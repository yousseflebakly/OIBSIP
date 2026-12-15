import { Order } from "../models/order.model.js";

import {
  createOrder,
  OrderError,
} from "./order.service.js";

import {
  createRequestHash,
} from "../utils/idempotency.js";

import type {
  CreateOrderInput,
} from "../validators/order.validator.js";

export async function createOrderOnce(
  userId: string,
  input: CreateOrderInput,
  idempotencyKey: string
) {
  const requestHash = createRequestHash(input);

  const findExisting = () =>
    Order.findOne({
      user: userId,
      idempotencyKey,
    }).select("+requestHash");

  const validateExisting = (
    existing: NonNullable<
      Awaited<ReturnType<typeof findExisting>>
    >
  ) => {
    if (existing.requestHash !== requestHash) {
      throw new OrderError(
        "This request key was already used for a different order",
        409
      );
    }

    const result = existing.toObject();

    delete result.requestHash;

    return result;
  };

  const existing = await findExisting();

  if (existing) {
    return validateExisting(existing);
  }

  try {
    const order = await createOrder(
      userId,
      input,
      {
        idempotencyKey,
        requestHash,
      }
    );

    const result = order.toObject();

    delete result.requestHash;

    return result;
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      const duplicate = await findExisting();

      if (duplicate) {
        return validateExisting(duplicate);
      }
    }

    throw error;
  }
}