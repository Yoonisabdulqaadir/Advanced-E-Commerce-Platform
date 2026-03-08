import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import type { User } from "@/types";

export const metadata: Metadata = {
  title: "Suppliers | NovaCart"
};

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

interface SuppliersPageProps {
  searchParams?: {
    search?: string;
    country?: string;
    verified?: string;
  };
}

async function fetchSuppliers(searchParams?: SuppliersPageProps["searchParams"]) {
  try {
    const params = new URLSearchParams();
    if (searchParams?.search) params.set("search", searchParams.search);
    if (searchParams?.country) params.set("country", searchParams.country);
    if (searchParams?.verified) params.set("verified", searchParams.verified);
    params.set("limit", "48");

    const response = await fetch(`${API_BASE}/suppliers?${params.toString()}`, { next: { revalidate: 120 } });
    if (!response.ok) return [];
    const json = (await response.json()) as { data?: { suppliers?: User[] } };
    return json.data?.suppliers || [];
  } catch {
    return [];
  }
}

export default async function SuppliersPage({ searchParams }: SuppliersPageProps) {
  const suppliers = await fetchSuppliers(searchParams);

  return (
    <section className="container py-10">
      <div className="mb-6">
        <h1 className="text-3xl font-black">Suppliers</h1>
        <p className="mt-1 text-sm text-muted-foreground">Browse global suppliers and open their storefronts.</p>
      </div>

      <form className="mb-6 grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-4">
        <input
          name="search"
          defaultValue={searchParams?.search || ""}
          placeholder="Company or supplier name"
          className="h-11 rounded-xl border border-border bg-background px-3 text-sm outline-none"
        />
        <input
          name="country"
          defaultValue={searchParams?.country || ""}
          placeholder="Country"
          className="h-11 rounded-xl border border-border bg-background px-3 text-sm outline-none"
        />
        <select
          name="verified"
          defaultValue={searchParams?.verified || ""}
          className="h-11 rounded-xl border border-border bg-background px-3 text-sm"
        >
          <option value="">All suppliers</option>
          <option value="true">Verified only</option>
          <option value="false">Non-verified</option>
        </select>
        <button className="h-11 rounded-2xl bg-primary px-4 text-sm font-semibold text-primary-foreground">Search</button>
      </form>

      {suppliers.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {suppliers.map((supplier) => (
            <Link key={supplier._id} href={`/suppliers/${supplier._id}`} className="rounded-2xl border border-border bg-card p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{supplier.companyName || supplier.name}</p>
                  <p className="text-sm text-muted-foreground">{supplier.country || "Global"}</p>
                </div>
                {supplier.verifiedSupplier ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-1 text-xs text-success">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Verified
                  </span>
                ) : null}
              </div>
              <div className="mt-3 text-xs text-muted-foreground">
                <p>Products: {supplier.productCount || 0}</p>
                <p>Rating: {supplier.avgRating?.toFixed?.(1) || "0.0"}</p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          No suppliers found for this filter.
        </div>
      )}
    </section>
  );
}
