"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, MessageCircle, ShoppingCart, Star, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Product } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { useCart } from "@/context/cart-context";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const supplierPath = product.createdBy?._id ? `/suppliers/${product.createdBy._id}` : "/suppliers";

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      whileHover={{ y: -6, scale: 1.01 }}
      transition={{ duration: 0.25 }}
      className="group overflow-hidden rounded-2xl border border-border bg-card"
    >
      <div className="relative h-52 overflow-hidden">
        <Image
          src={product.images[0] || "https://res.cloudinary.com/demo/image/upload/v1693278802/shoes.jpg"}
          alt={product.name}
          fill
          className="object-cover transition duration-300 group-hover:scale-110"
        />
        {product.discountPrice ? <Badge className="absolute left-3 top-3">Sale</Badge> : null}
        <button className="absolute right-3 top-3 rounded-full border border-white/30 bg-black/30 p-2 text-white backdrop-blur">
          <Heart className="h-4 w-4" />
        </button>
      </div>
      <div className="space-y-3 p-4">
        <Link href={`/products/${product.slug}`} className="line-clamp-1 text-sm font-semibold hover:text-primary">
          {product.name}
        </Link>
        <p className="line-clamp-1 text-xs text-muted-foreground">
          Supplier: {product.createdBy?.companyName || product.createdBy?.name || "Global Supplier"}
          {product.supplierCountry ? ` | ${product.supplierCountry}` : ""}
        </p>
        <p className="text-xs text-muted-foreground">
          MOQ: {product.moq || 1} {product.unit || "pcs"}
        </p>
        <div className="flex items-center gap-2 text-amber-500">
          <Star className="h-4 w-4 fill-current" />
          <span className="text-sm">{product.rating.toFixed(1)}</span>
          <span className="text-xs text-muted-foreground">({product.reviewsCount})</span>
          {product.createdBy?.verifiedSupplier ? (
            <span className="inline-flex items-center gap-1 text-xs text-success">
              <ShieldCheck className="h-3.5 w-3.5" /> Verified
            </span>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <p className="font-bold text-primary">{formatCurrency(product.discountPrice ?? product.price)}</p>
          {product.discountPrice ? (
            <p className="text-sm text-muted-foreground line-through">{formatCurrency(product.price)}</p>
          ) : null}
        </div>
        <Button className="w-full" onClick={() => addItem(product)}>
          <ShoppingCart className="mr-2 h-4 w-4" />
          Add to Cart
        </Button>
        <Button variant="secondary" className="w-full" onClick={() => (window.location.href = supplierPath)}>
          <MessageCircle className="mr-2 h-4 w-4" />
          Contact Supplier
        </Button>
      </div>
    </motion.article>
  );
}
