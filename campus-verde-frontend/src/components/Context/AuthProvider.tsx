
import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import { AuthContext } from "./AuthContext";
import {
  login,
  restoreSession,
  logout,
} from "../../services/authService";
import type { LoginCredentials } from "../../services/authService";
import type { AuthUser } from "./AuthContext";

interface AuthProviderProps {
  children: ReactNode;
}

export default function AuthProvider({
  children,
}: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const isAuthenticated = user !== null;

  // Recupera a sessão ao iniciar a aplicação
  useEffect(() => {
    let cancelled = false;

    async function loadSession() {
      try {
        const profile = await restoreSession();

        if (!cancelled) {
          setUser(profile);
        }
      } catch {
        if (!cancelled) {
          setUser(null);
        }
      } finally {
        if (!cancelled) {
          setAuthLoading(false);
        }
      }
    }

    void loadSession();

    return () => {
      cancelled = true;
    };
  }, []);

  async function signIn(credentials: LoginCredentials) {
    await login(credentials);

    const profile = await restoreSession();

    setUser(profile);
  }

  async function signOut() {
    await logout();
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        authLoading,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
