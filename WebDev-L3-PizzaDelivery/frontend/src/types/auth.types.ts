export type UserRole = "user" | "admin";

export interface User {
  userId: string;
  name: string;
  email: string;
  role: UserRole;
  isVerified: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
}

export interface ForgotPasswordCredentials {
  email: string;
}

export interface ResetPasswordCredentials {
  token: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token: string;
  user: User;
}

export interface ApiResponse {
  success: boolean;
  message: string;
  emailSent?: boolean;
}

export interface ProfileResponse {
  success: boolean;
  message: string;
  user: User;
}