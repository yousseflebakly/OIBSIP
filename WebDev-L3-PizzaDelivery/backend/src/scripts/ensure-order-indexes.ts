import "dotenv/config";
import mongoose from "mongoose";

import { Order } from "../models/order.model.js";

async function ensureIndexes() {
  try {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
      throw new Error("MONGODB_URI is missing");
    }

    await mongoose.connect(uri);

    await Order.createIndexes();

    const indexes =
      await Order.collection.indexes();

    console.log("Order indexes are ready:");

    console.log(
      JSON.stringify(indexes, null, 2)
    );
  } catch (error) {
    console.error("Index creation failed:", error);

    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

void ensureIndexes();