import { api } from "@/services/api";
import type { ApiResponse, User } from "@/types";

export interface AdminMetrics {
  totalRevenue: number;
  totalUsers: number;
  totalOrders: number;
  totalProducts: number;
  totalCategories: number;
  lowStockProducts: number;
  monthlyRevenue: Array<{ _id: number; revenue: number; orders: number }>;
  bestSellingProducts: Array<{ _id: string; sold: number; name?: string }>;
  categoryDistribution: Array<{ _id: string; count: number }>;
}

export interface AdminUsersResponse {
  users: User[];
  total: number;
  page: number;
  pages: number;
}

export const adminService = {
  metrics: () => api.get<ApiResponse<AdminMetrics>>("/admin/metrics"),
  users: (query = "page=1&limit=8") => api.get<ApiResponse<AdminUsersResponse>>(`/admin/users?${query}`),
  updateUserRole: (userId: string, role: "admin" | "customer" | "vendor") =>
    api.patch<ApiResponse<User>>(`/admin/users/${userId}/role`, { role }),
  verifySupplier: (userId: string, verifiedSupplier: boolean) =>
    api.patch<ApiResponse<User>>(`/admin/users/${userId}/verify-supplier`, { verifiedSupplier })
};
