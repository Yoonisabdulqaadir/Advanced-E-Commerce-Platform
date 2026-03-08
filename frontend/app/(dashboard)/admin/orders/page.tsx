import { OrdersManagement } from "@/components/dashboard/orders-management";

export default function AdminOrdersPage() {
  return (
    <section className="container py-10">
      <h1 className="text-3xl font-black">Orders Management</h1>
      <p className="mt-2 text-sm text-muted-foreground">Track statuses, update order flow, and handle refunds.</p>
      <div className="mt-6">
        <OrdersManagement />
      </div>
    </section>
  );
}
