"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { AuthStorageService } from "@/services/auth-storage";
import { AuthSession } from "@/types";

export function useAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [session, setSession] = useState<AuthSession | null>(null);
  const router = useRouter();

  useEffect(() => {
    const currentSession = AuthStorageService.getSession();
    if (currentSession?.isLoggedIn) {
      setIsAuthenticated(true);
      setSession(currentSession);
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(
    (usernameInput: string, passwordInput: string): boolean => {
      const success = AuthStorageService.login(usernameInput, passwordInput);
      if (success) {
        setIsAuthenticated(true);
        setSession(AuthStorageService.getSession());
        router.push("/dashboard");
      }
      return success;
    },
    [router]
  );

  const logout = useCallback(() => {
    AuthStorageService.logout();
    setIsAuthenticated(false);
    setSession(null);
    router.push("/login");
  }, [router]);

  return {
    isAuthenticated,
    isLoading,
    session,
    username: session?.username ?? "",
    role: session?.role ?? null,
    department: session?.department ?? null,
    employeeId: session?.employeeId ?? null,
    login,
    logout,
  };
}
