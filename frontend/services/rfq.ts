import { api } from "@/services/api";
import type { ApiResponse, RFQ } from "@/types";

export interface CreateRfqPayload {
  productId: string;
  quantity: number;
  targetPrice?: number;
  message: string;
}

export const rfqService = {
  create: (payload: CreateRfqPayload) => api.post<ApiResponse<RFQ>>("/rfqs", payload),
  mine: () => api.get<ApiResponse<RFQ[]>>("/rfqs/me"),
  inbox: () => api.get<ApiResponse<RFQ[]>>("/rfqs/inbox"),
  respond: (id: string, payload: { message?: string; quotedPrice?: number; leadTimeDays?: number }) =>
    api.patch<ApiResponse<RFQ>>(`/rfqs/${id}/respond`, payload),
  updateStatus: (id: string, status: RFQ["status"]) =>
    api.patch<ApiResponse<RFQ>>(`/rfqs/${id}/status`, { status })
};
