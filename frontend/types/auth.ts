/**
 * TenBaskets Auth Types
 */

export type UserRole = "CUSTOMER" | "INSTRUCTOR" | "ADMIN";

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  phone: string;
  avatar: string | null;
  date_joined: string;
  last_login: string | null;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  password: string;
  password_confirm: string;
  phone?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user: User;
  access: string;
  refresh: string;
  role: UserRole;
}

export interface ApiError {
  success: false;
  message: string;
  errors?: Record<string, string[]>;
}
