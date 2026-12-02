/**
 * TenBaskets Auth Service
 * Thin wrapper around auth API endpoints.
 */

import api, { tokenStorage } from "@/lib/api";
import {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  User,
} from "@/types/auth";

export const authService = {
  /** Register a new customer account. */
  async register(data: RegisterRequest): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>("/auth/register/", data);
    return response.data;
  },

  /** Log in with email + password. Stores tokens on success. */
  async login(data: LoginRequest): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>("/auth/login/", data);
    if (response.data.success) {
      tokenStorage.setTokens(response.data.access, response.data.refresh);
      if (typeof window !== "undefined") {
        localStorage.setItem("tb_user", JSON.stringify(response.data.user));
      }
    }
    return response.data;
  },

  /**
   * Login or register with a Google credential (ID token).
   * The ID token is obtained from Google's Sign-In JS SDK on the frontend,
   * then verified server-side by the Django backend.
   */
  async googleLogin(idToken: string): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>("/auth/google/", {
      id_token: idToken,
    });
    if (response.data.success) {
      tokenStorage.setTokens(response.data.access, response.data.refresh);
      if (typeof window !== "undefined") {
        localStorage.setItem("tb_user", JSON.stringify(response.data.user));
      }
    }
    return response.data;
  },

  /** Logout — blacklists the refresh token on the server. */
  async logout(): Promise<void> {
    const refresh = tokenStorage.getRefresh();
    if (refresh) {
      try {
        await api.post("/auth/logout/", { refresh });
      } catch {
        // Ignore errors — clear locally regardless
      }
    }
    tokenStorage.clear();
  },

  /** Get the current authenticated user from the API. */
  async getMe(): Promise<User> {
    const response = await api.get<{ success: boolean; user: User }>("/auth/me/");
    return response.data.user;
  },

  /** Return the locally cached user (avoids an API call on every render). */
  getCachedUser(): User | null {
    if (typeof window === "undefined") return null;
    const raw = localStorage.getItem("tb_user");
    if (!raw) return null;
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  },
};
