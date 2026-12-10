"use client";

/**
 * TenBaskets Auth Context
 * Provides authentication state and actions throughout the app.
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/services/authService";
import { tokenStorage } from "@/lib/api";
import { User, LoginRequest, RegisterRequest, UserRole } from "@/types/auth";

// ─── Context Shape ────────────────────────────────────────────────────────────

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  role: UserRole | null;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  googleLogin: (idToken: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // On mount: rehydrate from cache, then verify with the API
  useEffect(() => {
    const init = async () => {
      const cached = authService.getCachedUser();
      if (cached) {
        setUser(cached);
      }

      const access = tokenStorage.getAccess();
      if (access) {
        try {
          const freshUser = await authService.getMe();
          setUser(freshUser);
          localStorage.setItem("tb_user", JSON.stringify(freshUser));
        } catch (error) {
          // Token invalid or expired and refresh also failed — state was cleared
          // by the interceptor; just clear local user state.
          // Silently fail if backend is not available (development with mock data)
          setUser(null);
          console.log("Backend not available - using mock data mode");
        }
      } else {
        setUser(null);
      }

      setIsLoading(false);
    };

    init();
  }, []);

  const login = useCallback(
    async (data: LoginRequest) => {
      const response = await authService.login(data);
      setUser(response.user);
    },
    []
  );

  const register = useCallback(async (data: RegisterRequest) => {
    const response = await authService.register(data);
    tokenStorage.setTokens(response.access, response.refresh);
    if (typeof window !== "undefined") {
      localStorage.setItem("tb_user", JSON.stringify(response.user));
    }
    setUser(response.user);
  }, []);

  const googleLogin = useCallback(async (idToken: string) => {
    const response = await authService.googleLogin(idToken);
    setUser(response.user);
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
    router.push("/login");
  }, [router]);

  const refreshUser = useCallback(async () => {
    try {
      const freshUser = await authService.getMe();
      setUser(freshUser);
      localStorage.setItem("tb_user", JSON.stringify(freshUser));
    } catch {
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        role: user?.role ?? null,
        login,
        register,
        googleLogin,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return ctx;
}
