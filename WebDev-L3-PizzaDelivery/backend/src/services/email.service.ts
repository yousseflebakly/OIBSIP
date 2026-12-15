
import nodemailer from "nodemailer";

const createTransporter = () => {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    throw new Error("SMTP configuration is missing");
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    requireTLS: port === 587,

    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 30000,

    auth: {
      user,
      pass,
    },
  });
};

const sendEmail = async (
  to: string,
  subject: string,
  text: string
): Promise<void> => {
  const transporter = createTransporter();

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    to,
    subject,
    text,
  });
};

export const sendVerificationEmail = async (
  email: string,
  token: string
): Promise<void> => {
  const frontendUrl =
    process.env.FRONTEND_URL || "http://localhost:5173";

  const url = new URL("/verify-email", frontendUrl);
  url.searchParams.set("token", token);

  await sendEmail(
    email,
    "Verify your Pizza Delivery account",
    `Welcome to Pizza Delivery!

Please verify your email using the following link:

${url.toString()}

If you did not create this account, ignore this email.`
  );
};

export const sendPasswordResetEmail = async (
  email: string,
  token: string
): Promise<void> => {
  const frontendUrl =
    process.env.FRONTEND_URL || "http://localhost:5173";

  const url = new URL("/reset-password", frontendUrl);
  url.searchParams.set("token", token);

  await sendEmail(
    email,
    "Reset your Pizza Delivery password",
    `You requested a password reset.

Reset your password using the following link:

${url.toString()}

If you did not request this, ignore this email.`
  );
};

interface LowStockEmailItem {
  name: string;
  type: string;
  stock: number;
  lowStockThreshold: number;
}

export const sendLowStockEmail = async (
  email: string,
  items: LowStockEmailItem[]
): Promise<void> => {
  if (items.length === 0) {
    return;
  }

  const frontendUrl =
    process.env.FRONTEND_URL || "http://localhost:5173";

  const dashboardUrl = new URL(
    "/admin",
    frontendUrl
  ).toString();

  const itemDetails = items
    .map(
      (item, index) =>
        `${index + 1}. ${item.name}
Category: ${item.type}
Available stock: ${item.stock} units
Alert threshold: ${item.lowStockThreshold} units`
    )
    .join("\n\n");

  await sendEmail(
    email,
    `[PizzaCraft] Low Stock Alert - ${items.length} ingredient(s)`,
    `Hello Administrator,

PizzaCraft has detected ingredients that have reached or fallen below their configured stock thresholds.

${itemDetails}

Please review your inventory and restock the affected ingredients.

Admin Dashboard:
${dashboardUrl}

This is an automated inventory notification.

PizzaCraft Management System`
  );
};
