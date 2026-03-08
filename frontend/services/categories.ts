import { api } from "@/services/api";
import type { ApiResponse, Category } from "@/types";

export const categoryService = {
  list: () => api.get<ApiResponse<Category[]>>("/categories")
};
