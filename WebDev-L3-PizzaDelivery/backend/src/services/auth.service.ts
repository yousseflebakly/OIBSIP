import { User } from "../models/user.model.js";
import {
  hashPassword,
  comparePassword,
} from "../utils/password.js";
import { generateToken } from "../utils/jwt.js";
import {
  generateSecureToken,
  hashToken,
} from "../utils/token.js";
import {
  sendVerificationEmail,
  sendPasswordResetEmail,
} from "./email.service.js";

export class AuthError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number
  ) {
    super(message);
    this.name = "AuthError";
  }
}

interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

interface LoginInput {
  email: string;
  password: string;
}

export const registerUser = async (
  data: RegisterInput
) => {
  const email = data.email.trim().toLowerCase();

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new AuthError("Email is already registered", 409);
  }

  const hashedPassword = await hashPassword(data.password);
  const verificationToken = generateSecureToken();

  let user;

  try {
    user = await User.create({
      name: data.name,
      email,
      password: hashedPassword,
      role: "user",
      isVerified: false,
      verificationToken: hashToken(verificationToken),
      verificationTokenExpires: new Date(
        Date.now() + 24 * 60 * 60 * 1000
      ),
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      throw new AuthError(
        "Email is already registered",
        409
      );
    }

    throw error;
  }

  let emailSent = true;

  try {
    await sendVerificationEmail(
      user.email,
      verificationToken
    );
  } catch {
    emailSent = false;
    console.error("Verification email delivery failed");
  }

  return {
    message: emailSent
      ? "Registration successful. Please verify your email."
      : "Account created, but verification email could not be sent.",
    emailSent,
  };
};

export const loginUser = async (
  data: LoginInput,
  requiredRole: "user" | "admin" = "user"
) => {
  if (Buffer.byteLength(data.password, "utf8") > 72) {
    throw new AuthError("Invalid email or password", 401);
  }

  const user = await User.findOne({
    email: data.email.trim().toLowerCase(),
  }).select("+password");

  if (!user) {
    throw new AuthError("Invalid email or password", 401);
  }

  const isPasswordValid = await comparePassword(
    data.password,
    user.password
  );

  if (!isPasswordValid || user.role !== requiredRole) {
    throw new AuthError("Invalid email or password", 401);
  }

  if (!user.isVerified) {
    throw new AuthError(
      "Please verify your email first",
      403
    );
  }

  const token = generateToken({
    userId: user._id.toString(),
    role: user.role,
    tokenVersion: user.tokenVersion ?? 0,
  });

  return {
    message: "Login successful",
    token,
    user: {
  userId: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role,
  isVerified: user.isVerified,
},
  };
};

export const verifyEmail = async (token: string) => {
  const user = await User.findOneAndUpdate(
    {
      verificationToken: hashToken(token),
      verificationTokenExpires: { $gt: new Date() },
      isVerified: false,
    },
    {
      $set: { isVerified: true },
      $unset: {
        verificationToken: 1,
        verificationTokenExpires: 1,
      },
    }
  );

  if (!user) {
    throw new AuthError(
      "Invalid or expired verification token",
      400
    );
  }

  return {
    message: "Email verified successfully",
  };
};
export const forgotPassword = async (email: string) => {
  const message =
    "If an account exists, a password reset link will be sent.";

  const user = await User.findOne({
    email: email.trim().toLowerCase(),
    isVerified: true,
  });

 if (!user) {
  return { message };
}



  const resetToken = generateSecureToken();

  user.resetPasswordToken = hashToken(resetToken);

  user.resetPasswordExpires = new Date(
    Date.now() + 15 * 60 * 1000
  );

  await user.save();

  try {
    await sendPasswordResetEmail(user.email, resetToken);
  } catch {
    console.error("Password reset email delivery failed");
  }

  return { message };
};
export const resetPassword = async (
  token: string,
  password: string
) => {
  const hashedPassword = await hashPassword(password);

  const user = await User.findOneAndUpdate(
    {
      resetPasswordToken: hashToken(token),
      resetPasswordExpires: { $gt: new Date() },
      isVerified: true,
    },
    {
      $set: {
        password: hashedPassword,
      },
      $inc: {
  tokenVersion: 1,
},
      $unset: {
        resetPasswordToken: 1,
        resetPasswordExpires: 1,
      },
    }
  );

  if (!user) {
    throw new AuthError(
      "Invalid or expired password reset token",
      400
    );
  }

  return {
    message: "Password reset successfully",
  };
};
export const resendVerificationEmail = async (
  email: string
) => {
  const message =
    "If an unverified account exists, a verification email will be sent.";

  const user = await User.findOne({
    email: email.trim().toLowerCase(),
    isVerified: false,
  });

  if (!user) {
    return { message };
  }

  const verificationToken = generateSecureToken();

  user.verificationToken = hashToken(verificationToken);

  user.verificationTokenExpires = new Date(
    Date.now() + 24 * 60 * 60 * 1000
  );

  await user.save();

  try {
    await sendVerificationEmail(
      user.email,
      verificationToken
    );
  } catch {
    console.error("Verification email delivery failed");
  }

  return { message };
};