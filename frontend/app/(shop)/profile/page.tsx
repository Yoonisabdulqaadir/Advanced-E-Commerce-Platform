"use client";

import { useEffect, useMemo, useState } from "react";
import { Clock3, Heart, PackageCheck, User, FileText } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { orderService } from "@/services/orders";
import { rfqService } from "@/services/rfq";
import type { Order, RFQ } from "@/types";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [rfqs, setRfqs] = useState<RFQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [rfqActionLoading, setRfqActionLoading] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      if (!user) return;
      setLoading(true);
      try {
        const [ordersRes, rfqsRes] = await Promise.all([
          orderService.listMine(),
          user.role === "vendor" ? rfqService.inbox() : rfqService.mine()
        ]);
        setOrders(ordersRes.data || []);
        setRfqs(rfqsRes.data || []);
      } catch {
        setOrders([]);
        setRfqs([]);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [user]);

  const respondToRfq = async (rfq: RFQ) => {
    const quotedPrice = window.prompt("Enter quoted price:", String(rfq.targetPrice || ""));
    if (!quotedPrice) return;
    const leadTime = window.prompt("Lead time in days:", "7");
    if (!leadTime) return;
    const message = window.prompt("Response message:", "Thank you. Please check our quote and lead time.") || undefined;

    setRfqActionLoading(rfq._id);
    try {
      await rfqService.respond(rfq._id, {
        quotedPrice: Number(quotedPrice),
        leadTimeDays: Number(leadTime),
        message
      });
      const refreshed = await rfqService.inbox();
      setRfqs(refreshed.data || []);
    } catch {
      // no-op
    } finally {
      setRfqActionLoading("");
    }
  };

  const recentOrders = useMemo(() => orders.slice(0, 5), [orders]);
  const recentRfqs = useMemo(() => rfqs.slice(0, 5), [rfqs]);

  return (
    <section className="container py-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-black">My Profile</h1>
        <Button variant="secondary" onClick={() => logout()}>
          Logout
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <Card className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-primary/20 p-3 text-primary">
              <User className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold">{user?.name ?? "Guest User"}</p>
              <p className="text-sm text-muted-foreground">{user?.email ?? "no-email@example.com"}</p>
            </div>
          </div>
          <div className="grid gap-2 text-sm">
            <p>
              <span className="text-muted-foreground">Phone:</span> {user?.phone ?? "Not set"}
            </p>
            <p>
              <span className="text-muted-foreground">Country:</span> {user?.country ?? "Not set"}
            </p>
            <p>
              <span className="text-muted-foreground">Company:</span> {user?.companyName ?? "Not set"}
            </p>
            <p>
              <span className="text-muted-foreground">Account:</span> {user?.role}
            </p>
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <div className="mb-3 flex items-center gap-2">
              <Clock3 className="h-4 w-4" />
              <h2 className="font-semibold">Order Timeline</h2>
            </div>
            {loading ? (
              <p className="text-sm text-muted-foreground">Loading orders...</p>
            ) : recentOrders.length ? (
              <div className="space-y-3">
                {recentOrders.map((order) => (
                  <div key={order._id} className="rounded-xl border border-border p-3 text-sm">
                    <p className="font-medium">#{order._id.slice(-6).toUpperCase()}</p>
                    <p className="text-muted-foreground">{new Date(order.createdAt).toLocaleDateString()}</p>
                    <p className="mt-1 inline-flex rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">{order.status}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No orders yet.</p>
            )}
          </Card>

          <Card>
            <div className="mb-3 flex items-center gap-2">
              <FileText className="h-4 w-4" />
              <h2 className="font-semibold">{user?.role === "vendor" ? "Incoming RFQs" : "My RFQs"}</h2>
            </div>
            {loading ? (
              <p className="text-sm text-muted-foreground">Loading RFQs...</p>
            ) : recentRfqs.length ? (
              <div className="space-y-3">
                {recentRfqs.map((rfq) => (
                  <div key={rfq._id} className="rounded-xl border border-border p-3 text-sm">
                    <p className="font-medium">{rfq.product?.name || "Product"}</p>
                    <p className="text-muted-foreground">Qty: {rfq.quantity}</p>
                    {rfq.response?.quotedPrice ? (
                      <p className="text-muted-foreground">Quote: ${rfq.response.quotedPrice}</p>
                    ) : null}
                    <p className="mt-1 inline-flex rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">{rfq.status}</p>
                    {user?.role === "vendor" && rfq.status === "pending" ? (
                      <div className="mt-2">
                        <Button size="sm" onClick={() => respondToRfq(rfq)} disabled={rfqActionLoading === rfq._id}>
                          {rfqActionLoading === rfq._id ? "Sending..." : "Send Quote"}
                        </Button>
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No RFQ requests yet.</p>
            )}
          </Card>

          <Card>
            <div className="mb-3 flex items-center gap-2">
              <Heart className="h-4 w-4" />
              <h2 className="font-semibold">Wishlist</h2>
            </div>
            <p className="text-sm text-muted-foreground">Saved products appear here with one-click move to cart.</p>
            <div className="mt-3 rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
              <PackageCheck className="mb-2 h-5 w-5" />
              Wishlist grid scaffold is ready for live API data.
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
