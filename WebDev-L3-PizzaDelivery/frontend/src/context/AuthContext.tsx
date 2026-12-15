import { createContext } from "react";

import type {
  User,
  LoginCredentials,
} from "../types/auth.types";

export interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  login: (data: LoginCredentials) => Promise<User>;

  adminLogin: (data: LoginCredentials) => Promise<User>;

  logout: () => void;
}

export const AuthContext = createContext<
  AuthContextType | undefined
>(undefined);