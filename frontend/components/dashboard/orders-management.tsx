"use client";

import { useEffect, useMemo, useState } from "react";
import { orderService } from "@/services/orders";
import { Button } from "@/components/ui/button";
import type { Order } from "@/types";
import { formatCurrency } from "@/lib/utils";

const statuses: Order["status"][] = ["pending", "processing", "shipped", "delivered", "cancelled"];

export function OrdersManagement() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const loadOrders = async () => {
    setLoading(true);
    setError("");
    try {
      const query = statusFilter !== "all" ? `status=${statusFilter}&page=1&limit=50` : "page=1&limit=50";
      const response = await orderService.listAll(query);
      setOrders(response.data.orders || []);
    } catch {
      setError("Failed to load orders. Login as admin and ensure backend is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const updateStatus = async (orderId: string, status: Order["status"]) => {
    setMessage("");
    setError("");
    try {
      await orderService.updateStatus(orderId, status);
      setMessage(`Order ${orderId} updated to ${status}`);
      await loadOrders();
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Failed to update order status");
    }
  };

  const refundOrder = async (orderId: string) => {
    setMessage("");
    setError("");
    try {
      await orderService.refund(orderId);
      setMessage(`Refund processed for ${orderId}`);
      await loadOrders();
    } catch (refundError) {
      setError(refundError instanceof Error ? refundError.message : "Failed to refund order");
    }
  };

  const totalRevenue = useMemo(() => orders.reduce((sum, order) => sum + order.total, 0), [orders]);

  return (
    <section className="space-y-6">
      {error ? <p className="rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p> : null}
      {message ? <p className="rounded-xl bg-success/10 px-3 py-2 text-sm text-success">{message}</p> : null}

      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-black">Orders</h2>
          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm"
            >
              <option value="all">All statuses</option>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            <p className="text-sm text-muted-foreground">Revenue: {formatCurrency(totalRevenue)}</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase text-muted-foreground">
              <tr>
                <th className="pb-2">Order ID</th>
                <th className="pb-2">Customer</th>
                <th className="pb-2">Total</th>
                <th className="pb-2">Status</th>
                <th className="pb-2">Payment</th>
                <th className="pb-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {(loading ? [] : orders).map((order) => (
                <tr key={order._id} className="border-t border-border">
                  <td className="py-3">{order._id}</td>
                  <td className="py-3">{order.user?.name || "Customer"}</td>
                  <td className="py-3">{formatCurrency(order.total)}</td>
                  <td className="py-3">
                    <select
                      value={order.status}
                      onChange={(event) => updateStatus(order._id, event.target.value as Order["status"])}
                      className="h-9 rounded-lg border border-border bg-background px-2 text-sm"
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3">
                    <span className="capitalize">
                      {order.paymentStatus || "pending"} ({order.paymentMethod || "n/a"})
                    </span>
                  </td>
                  <td className="py-3">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => refundOrder(order._id)}
                      disabled={order.paymentStatus === "refunded"}
                    >
                      Refund
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && !orders.length ? <p className="py-4 text-sm text-muted-foreground">No orders available.</p> : null}
          {loading ? <p className="py-4 text-sm text-muted-foreground">Loading orders...</p> : null}
        </div>
      </div>
    </section>
  );
}
