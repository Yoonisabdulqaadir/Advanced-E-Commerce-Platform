import type { Metadata } from "next";
import { ShopView } from "@/components/product/shop-view";

export const metadata: Metadata = {
  title: "Products | NovaCart"
};

interface ProductsPageProps {
  searchParams?: {
    category?: string;
  };
}

export default function ProductsPage({ searchParams }: ProductsPageProps) {
  const category = searchParams?.category?.toLowerCase() || "";

  return (
    <section className="container py-10">
      <div className="mb-6">
        <h1 className="font-[var(--font-heading)] text-3xl font-black">
          {category ? `Category: ${category}` : "Explore Products"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">Instant search, animated filters, and premium product discovery.</p>
      </div>
      <ShopView initialCategory={category} />
    </section>
  );
}
