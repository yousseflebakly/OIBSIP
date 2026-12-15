import mongoose from "mongoose";
import type { ClientSession } from "mongoose";

import { Order } from "../models/order.model.js";
import { Ingredient } from "../models/ingredient.model.js";

import {
  InventoryReservation,
} from "../models/inventory-reservation.model.js";

import {
  RESERVATION_DURATION_MS,
} from "../config/inventory.config.js";

import {
  getInventoryRequirements,
} from "./inventory-requirements.service.js";

import { OrderError } from "./order.service.js";

export async function reserveInventory(
  orderId: string,
  userId: string
) {
  await InventoryReservation.init();

  return mongoose.connection.transaction(
    async (session) => {
      const order = await Order.findOne({
        _id: orderId,
        user: userId,
        status: "pending",
        paymentStatus: "pending",
      }).session(session);

      if (!order) {
        throw new OrderError(
          "Order is unavailable for payment",
          409
        );
      }

      const existing =
        await InventoryReservation.findOne({
          orderId: order._id,
        }).session(session);

      if (existing?.status === "consumed") {
        throw new OrderError(
          "Inventory already consumed",
          409
        );
      }

      if (existing?.status === "reserved") {
        if (existing.expiresAt.getTime() <= Date.now()) {
          throw new OrderError(
            "Inventory reservation has expired",
            409
          );
        }

        return existing;
      }

      const requirements =
        await getInventoryRequirements(
          order.items,
          session
        );

      if (requirements.size === 0) {
        throw new OrderError(
          "Order has no inventory requirements",
          409
        );
      }

      const reservedIngredients: {
        ingredientId: mongoose.Types.ObjectId;
        quantity: number;
      }[] = [];

      for (const [ingredientId, quantity] of requirements) {
        const ingredient =
          await Ingredient.findOneAndUpdate(
            {
              _id: ingredientId,
              isAvailable: true,
              stock: { $gte: quantity },
            },
            {
              $inc: { stock: -quantity },
            },
            {
              new: true,
              session,
            }
          );

        if (!ingredient) {
          throw new OrderError(
            "One or more ingredients have insufficient stock",
            409
          );
        }

        reservedIngredients.push({
          ingredientId: ingredient._id,
          quantity,
        });
      }

      const expiresAt = new Date(
        Date.now() + RESERVATION_DURATION_MS
      );

      if (existing?.status === "released") {
        existing.ingredients = reservedIngredients;
        existing.status = "reserved";
        existing.expiresAt = expiresAt;

        await existing.save({ session });

        return existing;
      }

      const [reservation] =
        await InventoryReservation.create(
          [
            {
              orderId: order._id,
              ingredients: reservedIngredients,
              status: "reserved",
              expiresAt,
            },
          ],
          { session }
        );

      return reservation;
    }
  );
}

export async function consumeInventory(
  orderId: string,
  session: ClientSession
) {
  const reservation =
    await InventoryReservation.findOne({
      orderId,
    }).session(session);

  if (!reservation) {
    throw new OrderError(
      "Inventory reservation not found",
      409
    );
  }

  if (reservation.status === "consumed") {
    return reservation;
  }

  if (reservation.status !== "reserved") {
    throw new OrderError(
      "Inventory is no longer reserved",
      409
    );
  }

  reservation.status = "consumed";

  await reservation.save({ session });

  return reservation;
}

export async function releaseInventory(
  orderId: string,
  session: ClientSession
) {
  const reservation =
    await InventoryReservation.findOneAndUpdate(
      {
        orderId,
        status: "reserved",
      },
      {
        $set: { status: "released" },
      },
      {
        new: true,
        session,
      }
    );

  if (!reservation) {
    return false;
  }

  for (const ingredient of reservation.ingredients) {
    const result = await Ingredient.updateOne(
      {
        _id: ingredient.ingredientId,
      },
      {
        $inc: {
          stock: ingredient.quantity,
        },
      },
      { session }
    );

    if (result.matchedCount !== 1) {
      throw new OrderError(
        "Unable to restore reserved inventory",
        409
      );
    }
  }

  return true;
}