"use client";

import { useEffect, useState } from "react";
import { adminService, type AdminMetrics } from "@/services/admin";
import { formatCurrency } from "@/lib/utils";

const fallback: AdminMetrics = {
  totalRevenue: 0,
  totalUsers: 0,
  totalOrders: 0,
  totalProducts: 0,
  totalCategories: 0,
  lowStockProducts: 0,
  monthlyRevenue: [],
  bestSellingProducts: [],
  categoryDistribution: []
};

export function AdminAnalyticsView() {
  const [metrics, setMetrics] = useState<AdminMetrics>(fallback);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await adminService.metrics();
        setMetrics(response.data);
      } catch {
        setError("Failed to load analytics metrics. Ensure backend is running and admin is logged in.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="space-y-4">
      {error ? <p className="rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p> : null}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Total Revenue</p>
          <p className="mt-1 text-2xl font-black">{formatCurrency(metrics.totalRevenue)}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Total Orders</p>
          <p className="mt-1 text-2xl font-black">{metrics.totalOrders.toLocaleString()}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Low Stock Products</p>
          <p className="mt-1 text-2xl font-black">{metrics.lowStockProducts.toLocaleString()}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5">
        <h3 className="mb-3 text-lg font-black">Best Selling Products</h3>
        {loading ? <p className="text-sm text-muted-foreground">Loading...</p> : null}
        {!loading && !metrics.bestSellingProducts.length ? (
          <p className="text-sm text-muted-foreground">No sales data yet.</p>
        ) : null}
        <div className="space-y-2">
          {metrics.bestSellingProducts.slice(0, 8).map((item) => (
            <div key={item._id} className="flex items-center justify-between rounded-xl border border-border px-3 py-2 text-sm">
              <span>{item.name || "Product"}</span>
              <span>{item.sold} sold</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
