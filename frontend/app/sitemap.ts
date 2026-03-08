import type { MetadataRoute } from "next";
import { mockProducts } from "@/lib/mock-data";
import type { Product } from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "http://localhost:3000";
  const routes = ["", "/products", "/cart", "/checkout", "/login", "/register", "/admin"].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date()
  }));

  let products = mockProducts;
  try {
    const response = await fetch(`${API_BASE}/products?limit=500`, { next: { revalidate: 3600 } });
    if (response.ok) {
      const json = (await response.json()) as { data?: { products?: Product[] } };
      products = json.data?.products?.length ? json.data.products : mockProducts;
    }
  } catch {
    products = mockProducts;
  }

  const productRoutes = products.map((product) => ({
    url: `${baseUrl}/products/${product.slug}`,
    lastModified: new Date()
  }));

  return [...routes, ...productRoutes];
}
