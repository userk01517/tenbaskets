/**
 * TenBaskets Admin Service
 */
import api from "@/lib/api";
import { InstructorProfile } from "@/types/classes";
import { User } from "@/types/auth";

export interface DashboardStats {
  total_revenue: number;
  total_orders: number;
  total_users: number;
  total_bookings: number;
  low_stock_products: { id: number; name: string; stock: number }[];
  monthly_sales: { month: string; revenue: number; orders: number }[];
}

export const adminService = {
  async getDashboardStats(): Promise<DashboardStats> {
    const res = await api.get<{ success: boolean; stats: DashboardStats }>(
      "/admin/dashboard/stats/"
    );
    return res.data.stats;
  },

  async getInstructors(): Promise<InstructorProfile[]> {
    const res = await api.get<{ success: boolean; instructors: InstructorProfile[] }>(
      "/admin/instructors/"
    );
    return res.data.instructors;
  },

  async verifyInstructor(id: number, isVerified: boolean): Promise<InstructorProfile> {
    const res = await api.patch<{ success: boolean; instructor: InstructorProfile }>(
      `/admin/instructors/${id}/verify/`,
      { is_verified: isVerified }
    );
    return res.data.instructor;
  },

  async getUsers(): Promise<{ count: number; results: User[] }> {
    const res = await api.get<{ count: number; results: User[] }>("/admin/users/");
    return res.data;
  },
};
