"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { UserRole } from "@/types/auth";

/**
 * Redirect unauthenticated users to /login.
 * Optionally restrict to a specific role(s).
 *
 * Usage:
 *   useRequireAuth();               // any authenticated user
 *   useRequireAuth("ADMIN");        // admin only
 *   useRequireAuth(["ADMIN","INSTRUCTOR"]);
 */
export function useRequireAuth(
  requiredRole?: UserRole | UserRole[]
): { isLoading: boolean } {
  const { isAuthenticated, isLoading, role } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated) {
      router.replace("/login");
      return;
    }

    if (requiredRole) {
      const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
      if (role && !roles.includes(role)) {
        // Authenticated but wrong role — send to home
        router.replace("/");
      }
    }
  }, [isAuthenticated, isLoading, role, requiredRole, router]);

  return { isLoading };
}
