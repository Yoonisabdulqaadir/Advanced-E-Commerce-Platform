import { notFound } from "next/navigation";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { ProductGrid } from "@/components/product/product-grid";
import type { SupplierStorefrontResponse } from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

interface SupplierStorePageProps {
  params: {
    id: string;
  };
  searchParams?: {
    search?: string;
    sort?: "newest" | "priceAsc" | "priceDesc" | "popular" | "bestRated";
  };
}

async function fetchSupplierStore(id: string, searchParams?: SupplierStorePageProps["searchParams"]) {
  try {
    const params = new URLSearchParams();
    if (searchParams?.search) params.set("search", searchParams.search);
    if (searchParams?.sort) params.set("sort", searchParams.sort);
    params.set("limit", "48");

    const response = await fetch(`${API_BASE}/suppliers/${id}?${params.toString()}`, {
      next: { revalidate: 60 }
    });
    if (!response.ok) return null;
    const json = (await response.json()) as { data?: SupplierStorefrontResponse };
    return json.data || null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: SupplierStorePageProps): Promise<Metadata> {
  const data = await fetchSupplierStore(params.id);
  if (!data) return { title: "Supplier Not Found | NovaCart" };
  const name = data.supplier.companyName || data.supplier.name;
  return {
    title: `${name} | Supplier Store`,
    description: `${name} storefront with B2B products, MOQ, and bulk pricing.`
  };
}

export default async function SupplierStorePage({ params, searchParams }: SupplierStorePageProps) {
  const data = await fetchSupplierStore(params.id, searchParams);
  if (!data) notFound();

  const supplierName = data.supplier.companyName || data.supplier.name;

  return (
    <section className="container py-10">
      <Link href="/suppliers" className="text-sm text-primary">
        Back to Suppliers
      </Link>

      <div className="mt-4 rounded-3xl border border-border bg-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black">{supplierName}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {data.supplier.country || "Global"} | {data.supplier.businessType || "B2B Supplier"}
            </p>
          </div>
          {data.supplier.verifiedSupplier ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-3 py-1 text-xs font-semibold text-success">
              <ShieldCheck className="h-4 w-4" />
              Verified Supplier
            </span>
          ) : null}
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-border bg-background p-4">
            <p className="text-xs text-muted-foreground">Products</p>
            <p className="text-xl font-black">{data.stats.totalProducts}</p>
          </div>
          <div className="rounded-2xl border border-border bg-background p-4">
            <p className="text-xs text-muted-foreground">Order Lines</p>
            <p className="text-xl font-black">{data.stats.totalOrders}</p>
          </div>
          <div className="rounded-2xl border border-border bg-background p-4">
            <p className="text-xs text-muted-foreground">Units Sold</p>
            <p className="text-xl font-black">{data.stats.totalUnitsSold}</p>
          </div>
        </div>
      </div>

      <form className="mt-6 grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-[1fr_220px_120px]">
        <input
          name="search"
          defaultValue={searchParams?.search || ""}
          placeholder="Search this supplier's products"
          className="h-11 rounded-xl border border-border bg-background px-3 text-sm outline-none"
        />
        <select
          name="sort"
          defaultValue={searchParams?.sort || "newest"}
          className="h-11 rounded-xl border border-border bg-background px-3 text-sm"
        >
          <option value="newest">Newest</option>
          <option value="priceAsc">Price: Low to High</option>
          <option value="priceDesc">Price: High to Low</option>
          <option value="popular">Most Popular</option>
          <option value="bestRated">Best Rated</option>
        </select>
        <button className="h-11 rounded-2xl bg-primary px-4 text-sm font-semibold text-primary-foreground">Apply</button>
      </form>

      <div className="mt-6">
        {data.products.length ? (
          <ProductGrid products={data.products} />
        ) : (
          <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
            No products found for this supplier with current filters.
          </div>
        )}
      </div>
    </section>
  );
}
