"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { UserDto } from "@/shared/types";

type AuthContextValue = {
  user: UserDto | null;
  loading: boolean;
  error: string;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    const res = await fetch("/api/auth/me");
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? "Provera prijave nije uspela");
    setUser(data.user);
    setError("");
  }, []);

  useEffect(() => {
    void refresh()
      .catch((error: unknown) => {
        setError(error instanceof Error ? error.message : "Greska");
      })
      .finally(() => setLoading(false));
  }, [refresh]);

  const logout = async () => {
    const res = await fetch("/api/auth/logout", { method: "POST" });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? "Odjava nije uspela");
    setUser(null);
    setError("");
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, refresh, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth zahteva AuthProvider");
  return value;
}
