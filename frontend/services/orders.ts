import { api } from "@/services/api";
import type { ApiResponse, Order } from "@/types";

export interface CheckoutPayload {
  items: {
    product: string;
    quantity: number;
  }[];
  shippingAddress: {
    fullName: string;
    phone: string;
    email: string;
    address: string;
    city: string;
    country: string;
    postalCode: string;
  };
  paymentMethod: "stripe" | "paypal" | "cod";
  couponCode?: string;
}

export const orderService = {
  checkout: (payload: CheckoutPayload) => api.post<ApiResponse<Order>>("/orders/checkout", payload),
  listMine: () => api.get<ApiResponse<Order[]>>("/orders/me"),
  listAll: (query = "page=1&limit=20") =>
    api.get<ApiResponse<{ orders: Order[]; total: number; page: number; pages: number }>>(`/orders?${query}`),
  updateStatus: (id: string, status: Order["status"]) =>
    api.patch<ApiResponse<Order>>(`/orders/${id}/status`, { status }),
  refund: (id: string) => api.post<ApiResponse<Order>>(`/orders/${id}/refund`)
};
