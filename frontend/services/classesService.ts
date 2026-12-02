/**
 * TenBaskets Classes Service
 */
import api from "@/lib/api";
import {
  BakingClass,
  BakingClassSummary,
  Booking,
  Certificate,
  InstructorBooking,
  InstructorProfile,
  PaginatedResponse,
} from "@/types";

export const classesService = {
  // ─── Public ──────────────────────────────────────────────────────────────

  async getClasses(params: {
    search?: string;
    level?: string;
    mode?: string;
    page?: number;
  } = {}): Promise<PaginatedResponse<BakingClassSummary>> {
    const p = new URLSearchParams();
    if (params.search) p.set("search", params.search);
    if (params.level) p.set("level", params.level);
    if (params.mode) p.set("mode", params.mode);
    if (params.page && params.page > 1) p.set("page", String(params.page));
    const res = await api.get<PaginatedResponse<BakingClassSummary>>(
      `/classes/?${p.toString()}`
    );
    return res.data;
  },

  async getClass(slug: string): Promise<BakingClass> {
    const res = await api.get<{ success: boolean; baking_class: BakingClass }>(
      `/classes/${slug}/`
    );
    return res.data.baking_class;
  },

  async getInstructors(): Promise<InstructorProfile[]> {
    const res = await api.get<{
      success: boolean;
      instructors: InstructorProfile[];
    }>("/instructors/");
    return res.data.instructors;
  },

  async getInstructor(id: number): Promise<InstructorProfile> {
    const res = await api.get<{
      success: boolean;
      instructor: InstructorProfile;
    }>(`/instructors/${id}/`);
    return res.data.instructor;
  },

  // ─── Booking ─────────────────────────────────────────────────────────────

  async bookSession(sessionId: number): Promise<Booking> {
    const res = await api.post<{ success: boolean; booking: Booking }>(
      `/classes/sessions/${sessionId}/book/`
    );
    return res.data.booking;
  },

  async getMyBookings(): Promise<Booking[]> {
    const res = await api.get<{ success: boolean; bookings: Booking[] }>(
      "/bookings/"
    );
    return res.data.bookings;
  },

  async cancelBooking(bookingId: number): Promise<Booking> {
    const res = await api.post<{ success: boolean; booking: Booking }>(
      `/bookings/${bookingId}/cancel/`
    );
    return res.data.booking;
  },

  async getCertificate(bookingId: number): Promise<Certificate> {
    const res = await api.get<{ success: boolean; certificate: Certificate }>(
      `/bookings/${bookingId}/certificate/`
    );
    return res.data.certificate;
  },

  // ─── Instructor ───────────────────────────────────────────────────────────

  async getInstructorClasses(): Promise<BakingClass[]> {
    const res = await api.get<{ success: boolean; classes: BakingClass[] }>(
      "/instructor/classes/"
    );
    return res.data.classes;
  },

  async getInstructorBookings(): Promise<InstructorBooking[]> {
    const res = await api.get<{
      success: boolean;
      bookings: InstructorBooking[];
    }>("/instructor/bookings/");
    return res.data.bookings;
  },

  async completeBooking(bookingId: number): Promise<InstructorBooking> {
    const res = await api.post<{
      success: boolean;
      booking: InstructorBooking;
    }>(`/instructor/bookings/${bookingId}/complete/`);
    return res.data.booking;
  },
};
