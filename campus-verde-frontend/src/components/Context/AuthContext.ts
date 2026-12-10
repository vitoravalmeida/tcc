
import { createContext, useContext } from "react";
import type { LoginCredentials } from "../../services/authService";

export interface AuthContextData {
  user: AuthUser | null;
  isAuthenticated: boolean;
  authLoading: boolean;
  signIn: (credentials: LoginCredentials) => Promise<void>;
  signOut: () => Promise<void>;
}

export interface AuthUser {
    id: string;
    username: string;
    email: string;
    role?: string
}

export const AuthContext = createContext<AuthContextData | undefined>(
  undefined
);

export function useAuth() {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
