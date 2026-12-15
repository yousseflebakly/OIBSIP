import mongoose from "mongoose";

import { Order } from "../models/order.model.js";

import {
  InventoryReservation,
} from "../models/inventory-reservation.model.js";

import {
  releaseInventory,
} from "./inventory-reservation.service.js";

export async function cleanupExpiredMockReservations() {
  const expiredReservations =
    await InventoryReservation.find({
      status: "reserved",
      expiresAt: { $lte: new Date() },
    })
      .select("orderId")
      .limit(100)
      .lean();

  let releasedCount = 0;

  for (const reservation of expiredReservations) {
    const released =
      await mongoose.connection.transaction(
        async (session) => {
          const order = await Order.findOne({
            _id: reservation.orderId,
            paymentMode: "mock",
            status: "pending",
            paymentStatus: "pending",
          }).session(session);

          if (!order) {
            return false;
          }

          const activeReservation =
            await InventoryReservation.findOne({
              orderId: order._id,
              status: "reserved",
              expiresAt: { $lte: new Date() },
            }).session(session);

          if (!activeReservation) {
            return false;
          }

          await releaseInventory(
            order._id.toString(),
            session
          );

          order.status = "cancelled";
          order.paymentStatus = "failed";

          await order.save({ session });

          return true;
        }
      );

    if (released) {
      releasedCount++;
    }
  }

  return releasedCount;
}