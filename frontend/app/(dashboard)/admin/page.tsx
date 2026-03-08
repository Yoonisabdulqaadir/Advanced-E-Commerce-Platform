import type { Metadata } from "next";
import { AdminOverview } from "@/components/dashboard/admin-overview";

export const metadata: Metadata = {
  title: "Admin Dashboard | NovaCart"
};

export default function AdminPage() {
  return (
    <section className="container py-10">
      <h1 className="mb-6 text-3xl font-black">Admin Dashboard</h1>
      <AdminOverview />
    </section>
  );
}
