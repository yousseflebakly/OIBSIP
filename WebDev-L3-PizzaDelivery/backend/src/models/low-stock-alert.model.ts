
import mongoose, {
  Schema,
  type Document,
} from "mongoose";

export interface ILowStockAlert extends Document {
  ingredientId: mongoose.Types.ObjectId;
  recipient: string;
  status: "pending" | "sending" | "sent";
  alertedStock: number;
  alertedThreshold: number;
  sentAt?: Date;
  claimId?: string;
  leaseUntil?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const lowStockAlertSchema =
  new Schema<ILowStockAlert>(
    {
      ingredientId: {
        type: Schema.Types.ObjectId,
        ref: "Ingredient",
        required: true,
      },

      recipient: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
      },

      status: {
        type: String,
        enum: ["pending", "sending", "sent"],
        default: "pending",
        required: true,
      },

      alertedStock: {
        type: Number,
        required: true,
        min: 0,
      },

      alertedThreshold: {
        type: Number,
        required: true,
        min: 0,
      },

      sentAt: {
        type: Date,
      },

      claimId: {
        type: String,
      },

      leaseUntil: {
        type: Date,
      },
    },
    {
      timestamps: true,
    }
  );

lowStockAlertSchema.index(
  {
    ingredientId: 1,
    recipient: 1,
  },
  {
    unique: true,
  }
);

export const LowStockAlert =
  mongoose.model<ILowStockAlert>(
    "LowStockAlert",
    lowStockAlertSchema
  );
