import { api } from "@/services/api";
import type { ApiResponse, SupplierStorefrontResponse, User } from "@/types";

export interface SupplierQuery {
  search?: string;
  country?: string;
  verified?: boolean;
  page?: number;
  limit?: number;
}

const toQuery = (query: SupplierQuery) => {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") params.append(key, String(value));
  });
  return params.toString() ? `?${params.toString()}` : "";
};

export const supplierService = {
  list: (query: SupplierQuery = {}) =>
    api.get<ApiResponse<{ suppliers: User[]; total: number; page: number; pages: number }>>(`/suppliers${toQuery(query)}`),
  byId: (id: string) => api.get<ApiResponse<SupplierStorefrontResponse>>(`/suppliers/${id}`)
};
