
import { randomUUID } from "node:crypto";

import { Ingredient } from "../models/ingredient.model.js";
import { User } from "../models/user.model.js";
import { LowStockAlert } from "../models/low-stock-alert.model.js";

import { getLowStockConfig } from "../config/low-stock.config.js";
import { sendLowStockEmail } from "./email.service.js";

const LEASE_DURATION_MS = 5 * 60 * 1000;

async function getAdminRecipients(): Promise<string[]> {
  const config = getLowStockConfig();

  if (config.adminEmail) {
    return [config.adminEmail.toLowerCase()];
  }

  const admins = await User.find({
    role: "admin",
    isVerified: true,
  })
    .select("email")
    .lean();

  return [
    ...new Set(
      admins.map((admin) => admin.email.toLowerCase())
    ),
  ];
}

export async function checkLowStock() {
  const config = getLowStockConfig();

  if (!config.enabled) {
    return 0;
  }

  const recipients = await getAdminRecipients();

  if (recipients.length === 0) {
    console.warn("No low stock alert recipients configured");
    return 0;
  }

  const ingredients = await Ingredient.find()
    .select("_id name type stock lowStockThreshold")
    .lean();

  const recoveredIds = ingredients
    .filter(
      (item) => item.stock > item.lowStockThreshold
    )
    .map((item) => item._id);

  if (recoveredIds.length > 0) {
    await LowStockAlert.deleteMany({
      ingredientId: { $in: recoveredIds },

      $or: [
        { status: { $ne: "sending" } },
        { leaseUntil: { $lte: new Date() } },
      ],
    });
  }

  const lowStockItems = ingredients.filter(
    (item) => item.stock <= item.lowStockThreshold
  );

  let sentCount = 0;

  for (const recipient of recipients) {
    const claimId = randomUUID();

    const claimedItems: typeof lowStockItems = [];

    try {
      for (const item of lowStockItems) {
        try {
          await LowStockAlert.updateOne(
            {
              ingredientId: item._id,
              recipient,
            },
            {
              $setOnInsert: {
                ingredientId: item._id,
                recipient,
                status: "pending",
                alertedStock: item.stock,
                alertedThreshold: item.lowStockThreshold,
              },
            },
            {
              upsert: true,
            }
          );
        } catch (error) {
          const code = (
            error as { code?: number }
          ).code;

          if (code !== 11000) {
            throw error;
          }
        }

        const now = new Date();

        const alert = await LowStockAlert.findOneAndUpdate(
          {
            ingredientId: item._id,
            recipient,

            $or: [
              { status: "pending" },
              {
                status: "sending",
                leaseUntil: { $lte: now },
              },
            ],
          },
          {
            $set: {
              status: "sending",
              claimId,
              leaseUntil: new Date(
                now.getTime() + LEASE_DURATION_MS
              ),
              alertedStock: item.stock,
              alertedThreshold: item.lowStockThreshold,
            },
          },
          {
            new: true,
          }
        );

        if (alert) {
          claimedItems.push(item);
        }
      }

      if (claimedItems.length === 0) {
        continue;
      }

      const currentItems = await Ingredient.find({
        _id: {
          $in: claimedItems.map((item) => item._id),
        },
        $expr: {
          $lte: ["$stock", "$lowStockThreshold"],
        },
      })
        .select("_id name type stock lowStockThreshold")
        .lean();

      const currentIds = new Set(
        currentItems.map((item) => item._id.toString())
      );

      const recoveredClaims = claimedItems
        .filter(
          (item) => !currentIds.has(item._id.toString())
        )
        .map((item) => item._id);

      if (recoveredClaims.length > 0) {
        await LowStockAlert.deleteMany({
          claimId,
          status: "sending",
          ingredientId: { $in: recoveredClaims },
        });
      }

      if (currentItems.length === 0) {
        continue;
      }

      await sendLowStockEmail(
        recipient,
        currentItems.map((item) => ({
          name: item.name,
          type: item.type,
          stock: item.stock,
          lowStockThreshold: item.lowStockThreshold,
        }))
      );

      await LowStockAlert.updateMany(
        {
          claimId,
          status: "sending",
        },
        {
          $set: {
            status: "sent",
            sentAt: new Date(),
          },

          $unset: {
            claimId: "",
            leaseUntil: "",
          },
        }
      );

      sentCount++;
    } catch {
      await LowStockAlert.updateMany(
        {
          claimId,
          status: "sending",
        },
        {
          $set: {
            status: "pending",
          },

          $unset: {
            claimId: "",
            leaseUntil: "",
          },
        }
      );

      console.error("Low stock notification failed");
    }
  }

  return sentCount;
}
