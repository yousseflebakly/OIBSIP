import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import { AuthContext } from "./AuthContext";
import { authApi } from "../api/auth.api";

import type {
  User,
  LoginCredentials,
  AuthResponse,
} from "../types/auth.types";

const TOKEN_KEY = "pizza_auth_token";

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);

  const [token, setToken] = useState<string | null>(
    () => sessionStorage.getItem(TOKEN_KEY)
  );

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const initializeAuth = async () => {
      try {
        if (!token) {
          if (active) setUser(null);
          return;
        }

        const response = await authApi.getProfile(token);

        if (active) {
          setUser(response.user);
        }
      } catch {
        if (active) {
          sessionStorage.removeItem(TOKEN_KEY);
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void initializeAuth();

    return () => {
      active = false;
    };
  }, [token]);

  const saveSession = (response: AuthResponse) => {
    sessionStorage.setItem(TOKEN_KEY, response.token);

    setToken(response.token);
    setUser(response.user);

    return response.user;
  };

  const login = async (data: LoginCredentials) => {
    const response = await authApi.login(data);
    return saveSession(response);
  };

  const adminLogin = async (data: LoginCredentials) => {
    const response = await authApi.adminLogin(data);
    return saveSession(response);
  };

  const logout = () => {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        isLoading,
        login,
        adminLogin,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}