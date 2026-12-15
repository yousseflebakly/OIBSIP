import "dotenv/config";
import mongoose from "mongoose";
import { User } from "../models/user.model.js";
import { hashPassword } from "../utils/password.js";

const seedAdmin = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI;
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!mongoUri || !email || !password) {
      throw new Error("Missing required environment variables");
    }

    if (
      password.length < 12 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      throw new Error("Invalid admin password length");
    }

    await mongoose.connect(mongoUri);

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      if (existingUser.role !== "admin") {
        throw new Error("Email belongs to a regular user");
      }

      console.log("Admin account already exists");
      return;
    }

    const hashedPassword = await hashPassword(password);

    await User.create({
      name: "Pizza Delivery Admin",
      email,
      password: hashedPassword,
      role: "admin",
      isVerified: true,
      tokenVersion: 0,
    });

    console.log("Admin account created successfully");
  } catch (error) {
    console.error(
      error instanceof Error ? error.message : "Admin creation failed"
    );
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

void seedAdmin();