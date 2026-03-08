import { api } from "@/services/api";
import type { ApiResponse, Product, ProductDetailsResponse, SearchSuggestion } from "@/types";

export interface ProductQuery {
  search?: string;
  category?: string;
  brand?: string;
  supplier?: string;
  company?: string;
  country?: string;
  verifiedSupplier?: boolean;
  readyToShip?: boolean;
  minMoq?: number;
  maxMoq?: number;
  minRating?: number;
  minPrice?: number;
  maxPrice?: number;
  sort?: "relevance" | "newest" | "priceAsc" | "priceDesc" | "popular" | "bestRated";
  page?: number;
  limit?: number;
}

export interface CreateProductPayload {
  name: string;
  slug: string;
  description: string;
  price: number;
  discountPrice?: number;
  category: string;
  stock: number;
  brand: string;
  images?: string[];
  isFeatured?: boolean;
}

const toQueryString = (query: ProductQuery) => {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.append(key, String(value));
    }
  });
  return params.toString() ? `?${params.toString()}` : "";
};

export const productService = {
  list: (query: ProductQuery = {}) => api.get<ApiResponse<{ products: Product[]; total: number }>>(`/products${toQueryString(query)}`),
  bySlug: (slug: string) => api.get<ApiResponse<ProductDetailsResponse>>(`/products/${slug}`),
  featured: () => api.get<ApiResponse<Product[]>>("/products/featured"),
  suggestions: (q: string) =>
    api.get<ApiResponse<SearchSuggestion[]>>(`/products/suggestions/query?q=${encodeURIComponent(q)}`),
  bySupplier: (supplierId: string) => api.get<ApiResponse<Product[]>>(`/products/supplier/${supplierId}`),
  create: (payload: CreateProductPayload) => api.post<ApiResponse<Product>>("/products", payload),
  update: (id: string, payload: Partial<Product>) => api.patch<ApiResponse<Product>>(`/products/${id}`, payload),
  remove: (id: string) => api.del<ApiResponse<null>>(`/products/${id}`)
};
