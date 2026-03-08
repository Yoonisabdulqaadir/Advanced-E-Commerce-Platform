import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { FadeIn } from "@/components/animations/fade-in";
import { ProductGrid } from "@/components/product/product-grid";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { mockProducts } from "@/lib/mock-data";
import type { Product } from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const categories = [
  "Electronics",
  "Clothing",
  "Shoes",
  "Phones",
  "Computers",
  "Accessories"
];

async function fetchHomeProducts() {
  try {
    const [featuredResponse, bestSellerResponse] = await Promise.all([
      fetch(`${API_BASE}/products/featured`, { next: { revalidate: 60 } }),
      fetch(`${API_BASE}/products?sort=popular&limit=12`, { next: { revalidate: 60 } })
    ]);

    if (!featuredResponse.ok || !bestSellerResponse.ok) {
      throw new Error("Unable to fetch home products");
    }

    const featuredJson = (await featuredResponse.json()) as { data?: Product[] };
    const bestSellerJson = (await bestSellerResponse.json()) as { data?: { products?: Product[] } };

    return {
      featured: featuredJson.data?.length ? featuredJson.data.slice(0, 4) : mockProducts.slice(0, 4),
      bestSellers: bestSellerJson.data?.products?.length ? bestSellerJson.data.products : mockProducts
    };
  } catch {
    return {
      featured: mockProducts.slice(0, 4),
      bestSellers: mockProducts
    };
  }
}

export default async function HomePage() {
  const { featured, bestSellers } = await fetchHomeProducts();
  const topSuppliers = Array.from(
    new Map(
      featured
        .filter((item) => item.createdBy)
        .map((item) => [item.createdBy?._id || item._id, item.createdBy])
    ).values()
  ).slice(0, 4);

  return (
    <>
      <section className="container relative overflow-hidden py-16 sm:py-24">
        <div className="absolute -left-10 top-12 h-40 w-40 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute right-0 top-0 h-56 w-56 rounded-full bg-accent/20 blur-3xl" />
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <FadeIn className="space-y-6">
            <Badge>
              <Sparkles className="mr-1.5 h-3.5 w-3.5" />
              Spring Launch Sale
            </Badge>
            <h1 className="font-[var(--font-heading)] text-4xl font-black leading-tight sm:text-6xl">
              Shopping That Feels
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent"> Alive</span>
            </h1>
            <p className="max-w-xl text-base text-muted-foreground sm:text-lg">
              Discover premium picks with cinematic animations, fast checkout, and curated collections across top categories.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/products">
                <Button size="lg">
                  Browse Products
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/products?sort=popular">
                <Button size="lg" variant="secondary">
                  Start Sourcing
                </Button>
              </Link>
              <Link href="/register?role=vendor">
                <Button size="lg" variant="secondary">
                  Become a Supplier
                </Button>
              </Link>
            </div>
          </FadeIn>

          <FadeIn delay={0.1}>
            <div className="glass-panel relative rounded-3xl p-6">
              <div className="grid grid-cols-2 gap-4">
                {featured.slice(0, 4).map((item) => (
                  <div key={item._id} className="rounded-2xl border border-white/30 bg-white/60 p-3 dark:bg-slate-800/50">
                    <p className="line-clamp-1 text-xs text-muted-foreground">{item.brand}</p>
                    <p className="line-clamp-1 text-sm font-semibold">{item.name}</p>
                    <p className="mt-1 text-sm font-bold text-primary">${item.discountPrice ?? item.price}</p>
                  </div>
                ))}
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      <section className="container py-10">
        <FadeIn>
          <div className="mb-6 flex items-center justify-between">
            <h2 className="font-[var(--font-heading)] text-2xl font-black sm:text-3xl">Featured Products</h2>
            <Link href="/products" className="text-sm font-semibold text-primary">
              View all
            </Link>
          </div>
        </FadeIn>
        <ProductGrid products={featured} />
      </section>

      <section className="container py-10">
        <FadeIn>
          <h2 className="font-[var(--font-heading)] text-2xl font-black sm:text-3xl">Shop by Category</h2>
        </FadeIn>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((category, index) => (
            <FadeIn key={category} delay={index * 0.05}>
              <Link
                href={`/products?category=${category.toLowerCase()}`}
                className="glass-panel block rounded-2xl px-4 py-6 text-center text-sm font-semibold transition hover:-translate-y-1 hover:shadow-lg"
              >
                {category}
              </Link>
            </FadeIn>
          ))}
        </div>
      </section>

      <section className="container py-12">
        <FadeIn>
          <h2 className="font-[var(--font-heading)] text-2xl font-black sm:text-3xl">Best Sellers</h2>
        </FadeIn>
        <div className="mt-6 flex snap-x gap-4 overflow-x-auto pb-3">
          {bestSellers.map((item) => (
            <div key={item._id} className="min-w-[240px] snap-start rounded-2xl border border-border bg-card p-4">
              <p className="text-xs text-muted-foreground">{item.category.name}</p>
              <p className="mt-1 line-clamp-1 font-semibold">{item.name}</p>
              <p className="mt-2 text-sm font-bold text-primary">${item.discountPrice ?? item.price}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container py-12">
        <FadeIn>
          <h2 className="font-[var(--font-heading)] text-2xl font-black sm:text-3xl">Verified Suppliers</h2>
          <p className="mt-1 text-sm text-muted-foreground">Connect with trusted manufacturers and wholesalers.</p>
        </FadeIn>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {topSuppliers.map((supplier) => (
            <Link
              href={supplier?._id ? `/suppliers/${supplier._id}` : "/suppliers"}
              key={supplier?._id || supplier?.name}
              className="rounded-2xl border border-border bg-card p-4"
            >
              <p className="font-semibold">{supplier?.companyName || supplier?.name || "Supplier"}</p>
              <p className="mt-1 text-sm text-muted-foreground">{supplier?.country || "Global"}</p>
              <p className="mt-2 text-xs text-success">{supplier?.verifiedSupplier ? "Verified Supplier" : "Standard Supplier"}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="container py-12">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="text-sm font-semibold">Trade Assurance</p>
            <p className="mt-1 text-xs text-muted-foreground">Supplier verification and order workflow tracking.</p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="text-sm font-semibold">Bulk Pricing</p>
            <p className="mt-1 text-xs text-muted-foreground">MOQ and quantity-based price tiers for B2B buyers.</p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="text-sm font-semibold">Global Sourcing</p>
            <p className="mt-1 text-xs text-muted-foreground">Search suppliers by country, category, and rating.</p>
          </div>
        </div>
      </section>
    </>
  );
}
