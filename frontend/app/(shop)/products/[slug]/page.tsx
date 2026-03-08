import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { mockProducts } from "@/lib/mock-data";
import { ProductDetails } from "@/components/product/product-details";
import type { Product, ProductDetailsResponse } from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

interface ProductPageProps {
  params: {
    slug: string;
  };
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  let product: ProductDetailsResponse | undefined;
  try {
    const response = await fetch(`${API_BASE}/products/${params.slug}`, { next: { revalidate: 60 } });
    if (response.ok) {
      const json = (await response.json()) as { data?: ProductDetailsResponse };
      product = json.data;
    }
  } catch {
    // fallback below
  }

  if (!product) {
    product = mockProducts.find((item) => item.slug === params.slug);
  }

  if (!product) {
    return { title: "Product Not Found | NovaCart" };
  }
  return {
    title: `${product.name} | NovaCart`,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      images: product.images
    }
  };
}

async function fetchProduct(slug: string) {
  try {
    const response = await fetch(`${API_BASE}/products/${slug}`, { cache: "no-store" });
    if (!response.ok) return null;
    const json = (await response.json()) as { data?: ProductDetailsResponse };
    return json.data || null;
  } catch {
    return null;
  }
}

async function fetchRelated(categorySlug: string, currentId: string) {
  try {
    const response = await fetch(`${API_BASE}/products?category=${encodeURIComponent(categorySlug)}&limit=8`, {
      next: { revalidate: 60 }
    });
    if (!response.ok) return [];
    const json = (await response.json()) as { data?: { products?: Product[] } };
    return (json.data?.products || []).filter((item) => item._id !== currentId).slice(0, 4);
  } catch {
    return [];
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const liveProduct = await fetchProduct(params.slug);
  const fallbackProduct = mockProducts.find((item) => item.slug === params.slug);
  const product = liveProduct || fallbackProduct;
  if (!product) notFound();

  const fallbackRelated = mockProducts.filter((item) => item._id !== product._id).slice(0, 4);
  const relatedProducts = liveProduct
    ? await fetchRelated(product.category.slug, product._id)
    : fallbackRelated;

  return (
    <section className="container py-10">
      <ProductDetails product={product} relatedProducts={relatedProducts.length ? relatedProducts : fallbackRelated} reviews={liveProduct?.reviews || []} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: product.name,
            description: product.description,
            image: product.images,
            brand: { "@type": "Brand", name: product.brand },
            offers: {
              "@type": "Offer",
              priceCurrency: "USD",
              price: product.discountPrice ?? product.price,
              availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"
            },
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: product.rating,
              reviewCount: product.reviewsCount
            }
          })
        }}
      />
    </section>
  );
}
