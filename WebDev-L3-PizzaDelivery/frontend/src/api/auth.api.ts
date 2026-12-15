import api from "./axios";

import type {
  LoginCredentials,
  RegisterCredentials,
  ForgotPasswordCredentials,
  ResetPasswordCredentials,
  AuthResponse,
  ApiResponse,
  ProfileResponse,
} from "../types/auth.types";

export const authApi = {
  register: async (data: RegisterCredentials) => {
    const response = await api.post<ApiResponse>(
      "/auth/register",
      data
    );
    return response.data;
  },

  login: async (data: LoginCredentials) => {
    const response = await api.post<AuthResponse>(
      "/auth/login",
      data
    );
    return response.data;
  },

  adminLogin: async (data: LoginCredentials) => {
    const response = await api.post<AuthResponse>(
      "/auth/admin/login",
      data
    );
    return response.data;
  },

  verifyEmail: async (token: string) => {
    const response = await api.post<ApiResponse>(
      "/auth/verify-email",
      { token }
    );
    return response.data;
  },

  forgotPassword: async (data: ForgotPasswordCredentials) => {
    const response = await api.post<ApiResponse>(
      "/auth/forgot-password",
      data
    );
    return response.data;
  },

  resetPassword: async (data: ResetPasswordCredentials) => {
    const response = await api.post<ApiResponse>(
      "/auth/reset-password",
      data
    );
    return response.data;
  },

  resendVerification: async (email: string) => {
    const response = await api.post<ApiResponse>(
      "/auth/resend-verification",
      { email }
    );
    return response.data;
  },

  getProfile: async (token: string) => {
    const response = await api.get<ProfileResponse>(
      "/auth/me",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  },
};