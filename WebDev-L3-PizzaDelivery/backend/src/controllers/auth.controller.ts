import type { Request, Response } from "express";
import { ZodError } from "zod";

import {
  AuthError,
  registerUser,
  loginUser,
  verifyEmail,
  forgotPassword,
  resetPassword,
  resendVerificationEmail,
} from "../services/auth.service.js";

import {
  registerSchema,
  loginSchema,
  verifyEmailSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "../validators/auth.validator.js";

const handleError = (
  error: unknown,
  res: Response
): void => {
  if (error instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  if (error instanceof AuthError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
    return;
  }

  console.error("Authentication request failed");

  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};

export const register = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const data = registerSchema.parse(req.body);
    const result = await registerUser(data);

    res.status(201).json({
      success: true,
      ...result,
    });
  } catch (error) {
    handleError(error, res);
  }
};

export const login = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const data = loginSchema.parse(req.body);
    const result = await loginUser(data);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    handleError(error, res);
  }
};

export const adminLogin = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const data = loginSchema.parse(req.body);
    const result = await loginUser(data, "admin");

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    handleError(error, res);
  }
};

export const verify = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { token } = verifyEmailSchema.parse(req.body);
    const result = await verifyEmail(token);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    handleError(error, res);
  }
};

export const forgot = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { email } = forgotPasswordSchema.parse(req.body);
    const result = await forgotPassword(email);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    handleError(error, res);
  }
};

export const reset = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { token, password } =
      resetPasswordSchema.parse(req.body);

    const result = await resetPassword(token, password);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    handleError(error, res);
  }
};

export const resend = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { email } = forgotPasswordSchema.parse(req.body);
    const result = await resendVerificationEmail(email);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    handleError(error, res);
  }
};