/**
 * TenBaskets Classes Types
 */
import { Product } from "./catalog";

export type ClassLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
export type ClassMode = "ONLINE" | "OFFLINE";
export type BookingStatus = "CONFIRMED" | "CANCELLED" | "COMPLETED";

export const CLASS_LEVEL_LABELS: Record<ClassLevel, string> = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
};

export const CLASS_LEVEL_COLORS: Record<ClassLevel, string> = {
  BEGINNER: "bg-green-100 text-green-700",
  INTERMEDIATE: "bg-amber-100 text-amber-700",
  ADVANCED: "bg-red-100 text-red-600",
};

export const CLASS_MODE_LABELS: Record<ClassMode, string> = {
  ONLINE: "Online",
  OFFLINE: "In-Person",
};

export interface InstructorUser {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  avatar: string | null;
}

export interface InstructorProfile {
  id: number;
  user: InstructorUser;
  bio: string;
  specialization: string;
  years_experience: number;
  rating: string;
  is_verified: boolean;
}

export interface ClassSession {
  id: number;
  date: string;
  start_time: string;
  max_seats: number;
  seats_booked: number;
  seats_left: number;
  is_full: boolean;
  meeting_link: string;
  venue: string;
}

export interface BakingClassSummary {
  id: number;
  title: string;
  slug: string;
  instructor: InstructorProfile;
  level: ClassLevel;
  price: string;
  duration_minutes: number;
  mode: ClassMode;
  cover_image: string | null;
  upcoming_session_count: number;
  is_published: boolean;
}

export interface BakingClass extends BakingClassSummary {
  description: string;
  required_materials: Product[];
  upcoming_sessions: ClassSession[];
  user_booked_sessions: number[];
  created_at: string;
}

export interface Certificate {
  certificate_id: string;
  issued_at: string;
}

export interface Booking {
  id: number;
  session: ClassSession;
  class_title: string;
  class_slug: string;
  status: BookingStatus;
  created_at: string;
  certificate: Certificate | null;
}

export interface InstructorBooking {
  id: number;
  session: ClassSession;
  class_title: string;
  user_name: string;
  user_email: string;
  status: BookingStatus;
  created_at: string;
  certificate: { certificate_id: string } | null;
}
