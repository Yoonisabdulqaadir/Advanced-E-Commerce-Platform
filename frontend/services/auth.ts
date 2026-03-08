import { api } from "@/services/api";
import type { ApiResponse, User } from "@/types";

interface AuthPayload {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export const authService = {
  register: (payload: {
    name: string;
    email: string;
    password: string;
    role?: "customer" | "vendor";
    phone?: string;
    country?: string;
    companyName?: string;
    businessType?: string;
  }) =>
    api.post<ApiResponse<AuthPayload>>("/auth/register", payload),
  login: (payload: { email: string; password: string }) => api.post<ApiResponse<AuthPayload>>("/auth/login", payload),
  logout: () => api.post<ApiResponse<null>>("/auth/logout"),
  me: () => api.get<ApiResponse<User>>("/auth/me"),
  forgotPassword: (email: string) => api.post<ApiResponse<null>>("/auth/forgot-password", { email }),
  resetPassword: (token: string, password: string) =>
    api.post<ApiResponse<null>>("/auth/reset-password", { token, password })
};
