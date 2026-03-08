"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import Image from "next/image";
import { Heart, MessageCircle, Minus, Plus, ShieldCheck, Star, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProductGrid } from "@/components/product/product-grid";
import { useCart } from "@/context/cart-context";
import { useAuth } from "@/context/auth-context";
import { rfqService } from "@/services/rfq";
import type { Product, Review } from "@/types";
import { formatCurrency } from "@/lib/utils";

const tabs = ["Description", "Specs", "Reviews"] as const;
type Tab = (typeof tabs)[number];

interface ProductDetailsProps {
  product: Product;
  relatedProducts: Product[];
  reviews?: Review[];
}

export function ProductDetails({ product, relatedProducts, reviews = [] }: ProductDetailsProps) {
  const [activeImage, setActiveImage] = useState(
    product.images[0] || "https://res.cloudinary.com/demo/image/upload/v1693278802/samples/ecommerce/analog-classic.jpg"
  );
  const [quantity, setQuantity] = useState(1);
  const [tab, setTab] = useState<Tab>("Description");
  const [saved, setSaved] = useState(false);

  const [showRfqModal, setShowRfqModal] = useState(false);
  const [rfqQuantity, setRfqQuantity] = useState(product.moq || 1);
  const [rfqTargetPrice, setRfqTargetPrice] = useState("");
  const [rfqMessage, setRfqMessage] = useState(
    `Hello, I am interested in ${product.name}. Please send quotation for bulk order.`
  );
  const [rfqPending, setRfqPending] = useState(false);
  const [rfqError, setRfqError] = useState("");
  const [rfqSuccess, setRfqSuccess] = useState("");

  const { user } = useAuth();
  const { addItem } = useCart();
  const supplierPath = product.createdBy?._id ? `/suppliers/${product.createdBy._id}` : "/suppliers";

  const stockPercent = Math.min(100, Math.max(5, Math.round((product.stock / 100) * 100)));

  const openRfqModal = () => {
    if (!user) {
      localStorage.setItem("intendedPath", `/products/${product.slug}`);
      window.location.href = `/login?next=${encodeURIComponent(`/products/${product.slug}`)}`;
      return;
    }
    setRfqError("");
    setRfqSuccess("");
    setShowRfqModal(true);
  };

  const submitRfq = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) return;

    setRfqPending(true);
    setRfqError("");
    setRfqSuccess("");
    try {
      await rfqService.create({
        productId: product._id,
        quantity: Math.max(1, Number(rfqQuantity) || 1),
        targetPrice: rfqTargetPrice ? Number(rfqTargetPrice) : undefined,
        message: rfqMessage
      });
      setRfqSuccess("RFQ sent successfully. Supplier will respond soon.");
    } catch (error) {
      setRfqError(error instanceof Error ? error.message : "Failed to submit RFQ");
    } finally {
      setRfqPending(false);
    }
  };

  return (
    <div className="space-y-10">
      <section className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="relative h-[420px] overflow-hidden rounded-3xl border border-border bg-card">
            <Image src={activeImage} alt={product.name} fill className="object-cover transition duration-500 hover:scale-110" />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {product.images.map((image) => (
              <button
                key={image}
                onClick={() => setActiveImage(image)}
                className="relative h-20 w-20 overflow-hidden rounded-xl border border-border"
              >
                <Image src={image} alt={product.name} fill className="object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-5">
          <Badge>{product.category.name}</Badge>
          <h1 className="text-3xl font-black">{product.name}</h1>
          <p className="text-muted-foreground">{product.description}</p>
          <div className="flex flex-wrap gap-2">
            <Badge>
              MOQ: {product.moq || 1} {product.unit || "pcs"}
            </Badge>
            <Badge>Lead time: {product.leadTimeDays || 7} days</Badge>
            {product.readyToShip ? <Badge className="border-success/40 bg-success/10 text-success">Ready to ship</Badge> : null}
          </div>

          <div className="flex items-center gap-3">
            <p className="text-2xl font-black text-primary">{formatCurrency(product.discountPrice ?? product.price)}</p>
            {product.discountPrice ? <p className="text-muted-foreground line-through">{formatCurrency(product.price)}</p> : null}
          </div>

          <div className="flex items-center gap-2 text-sm text-amber-500">
            <Star className="h-4 w-4 fill-current" /> {product.rating.toFixed(1)} ({product.reviewsCount} reviews)
          </div>

          <div className="rounded-xl border border-border bg-muted/20 p-3 text-sm">
            <p className="font-semibold">
              Supplier: {product.createdBy?.companyName || product.createdBy?.name || "Global Supplier"}
            </p>
            <p className="text-muted-foreground">
              {product.supplierCity ? `${product.supplierCity}, ` : ""}
              {product.supplierCountry || product.createdBy?.country || "N/A"}
            </p>
            {product.createdBy?.verifiedSupplier ? (
              <p className="mt-1 inline-flex items-center gap-1 text-success">
                <ShieldCheck className="h-4 w-4" /> Verified supplier
              </p>
            ) : null}
            <Link href={supplierPath} className="mt-2 inline-block text-xs font-semibold text-primary">
              View supplier storefront
            </Link>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between text-sm">
              <p>Stock status</p>
              <p>{product.stock} available</p>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${stockPercent}%` }}
                transition={{ duration: 0.8 }}
                className="h-full rounded-full bg-primary"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center rounded-xl border border-border">
              <button className="px-3 py-2" onClick={() => setQuantity((q) => Math.max(1, q - 1))}>
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center text-sm">{quantity}</span>
              <button className="px-3 py-2" onClick={() => setQuantity((q) => q + 1)}>
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <Button
              className="flex-1"
              onClick={() => {
                addItem(product, quantity);
                setQuantity(1);
              }}
            >
              Add to Cart
            </Button>
            <Button
              size="icon"
              variant={saved ? "default" : "secondary"}
              onClick={() => setSaved((prev) => !prev)}
              aria-label="wishlist"
            >
              <Heart className={`h-5 w-5 ${saved ? "fill-current" : ""}`} />
            </Button>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <Button
              variant="secondary"
              onClick={() => {
                localStorage.setItem("intendedPath", "/checkout");
                window.location.href = user ? "/checkout" : "/login";
              }}
            >
              Buy Now
            </Button>
            <Button variant="secondary" onClick={openRfqModal}>
              <MessageCircle className="mr-2 h-4 w-4" />
              Request Quotation
            </Button>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5">
        <div className="mb-4 flex flex-wrap gap-2">
          {tabs.map((item) => (
            <Button key={item} variant={tab === item ? "default" : "secondary"} onClick={() => setTab(item)}>
              {item}
            </Button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="text-sm text-muted-foreground"
          >
            {tab === "Description" ? <p>{product.description}</p> : null}
            {tab === "Specs" ? (
              <div className="grid gap-2 sm:grid-cols-2">
                <p>Brand: {product.brand}</p>
                <p>Category: {product.category.name}</p>
                <p>Stock: {product.stock}</p>
                <p>MOQ: {product.moq || 1}</p>
                <p>Unit: {product.unit || "piece"}</p>
                <p>Lead time: {product.leadTimeDays || 7} days</p>
                <p>Shipping: {product.shippingOptions?.length ? product.shippingOptions.join(", ") : "Standard"}</p>
                <p>SKU: {product._id.toUpperCase()}</p>
              </div>
            ) : null}
            {tab === "Reviews" ? (
              <div className="space-y-3">
                <p>Verified customers rate this product {product.rating.toFixed(1)} / 5.</p>
                {reviews.length ? (
                  reviews.slice(0, 3).map((review) => (
                    <div key={review._id} className="rounded-xl border border-border p-3">
                      <p className="text-sm">{review.comment}</p>
                      <p className="mt-1 text-xs">
                        {review.user?.name || "Verified Buyer"}
                        {review.verifiedPurchase ? " - Verified Purchase" : ""}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="rounded-xl border border-border p-3">
                    <p className="text-sm">No reviews yet for this product.</p>
                  </div>
                )}
              </div>
            ) : null}
          </motion.div>
        </AnimatePresence>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-black">Related Products</h2>
        <ProductGrid products={relatedProducts} />
      </section>

      <AnimatePresence>
        {showRfqModal ? (
          <>
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm"
              onClick={() => setShowRfqModal(false)}
              aria-label="Close RFQ modal"
            />
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="fixed left-1/2 top-1/2 z-[60] w-[95%] max-w-xl -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-card p-5"
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-black">Request Quotation</h3>
                <Button size="icon" variant="ghost" onClick={() => setShowRfqModal(false)}>
                  <X className="h-5 w-5" />
                </Button>
              </div>

              <form className="space-y-3" onSubmit={submitRfq}>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="text-sm">
                    <span className="mb-1 block text-xs text-muted-foreground">Quantity</span>
                    <input
                      type="number"
                      min={1}
                      value={rfqQuantity}
                      onChange={(event) => setRfqQuantity(Number(event.target.value) || 1)}
                      className="h-10 w-full rounded-xl border border-border bg-background px-3"
                    />
                  </label>
                  <label className="text-sm">
                    <span className="mb-1 block text-xs text-muted-foreground">Target price (optional)</span>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      value={rfqTargetPrice}
                      onChange={(event) => setRfqTargetPrice(event.target.value)}
                      className="h-10 w-full rounded-xl border border-border bg-background px-3"
                    />
                  </label>
                </div>

                <label className="text-sm">
                  <span className="mb-1 block text-xs text-muted-foreground">Message</span>
                  <textarea
                    rows={5}
                    value={rfqMessage}
                    onChange={(event) => setRfqMessage(event.target.value)}
                    className="w-full rounded-xl border border-border bg-background p-3"
                    placeholder="Write your requirements, delivery country, and customization request..."
                  />
                </label>

                {rfqError ? <p className="text-sm text-danger">{rfqError}</p> : null}
                {rfqSuccess ? <p className="text-sm text-success">{rfqSuccess}</p> : null}

                <div className="flex items-center justify-end gap-2">
                  <Button type="button" variant="secondary" onClick={() => setShowRfqModal(false)}>
                    Cancel
                  </Button>
                  <Button disabled={rfqPending}>{rfqPending ? "Sending..." : "Send RFQ"}</Button>
                </div>
              </form>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
