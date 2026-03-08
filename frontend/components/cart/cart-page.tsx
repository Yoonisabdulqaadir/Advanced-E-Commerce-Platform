"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/context/cart-context";
import { useAuth } from "@/context/auth-context";
import { formatCurrency } from "@/lib/utils";

export function CartPageView() {
  const { user } = useAuth();
  const { items, subtotal, updateQty, removeItem } = useCart();
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const shipping = subtotal > 150 ? 0 : 12;
  const tax = subtotal * 0.08;
  const total = subtotal + tax + shipping;
  const progress = Math.min(100, Math.round((subtotal / 150) * 100));

  if (!items.length) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        <p className="text-lg font-semibold">Your cart is empty</p>
        <p className="mt-1 text-sm text-muted-foreground">Add products to continue checkout.</p>
        <Link href="/products">
          <Button className="mt-4">Browse Products</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="space-y-3">
        <AnimatePresence>
          {items.map((item) => (
            <motion.div
              key={item.product._id}
              layout
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="rounded-2xl border border-border bg-card p-4"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="font-semibold">{item.product.name}</p>
                  <p className="text-sm text-muted-foreground">{formatCurrency(item.product.discountPrice ?? item.product.price)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center rounded-xl border border-border">
                    <button className="px-2 py-1.5" onClick={() => updateQty(item.product._id, item.quantity - 1)}>
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-8 text-center text-sm">{item.quantity}</span>
                    <button className="px-2 py-1.5" onClick={() => updateQty(item.product._id, item.quantity + 1)}>
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <button onClick={() => removeItem(item.product._id)} className="text-danger">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <aside className="h-fit rounded-2xl border border-border bg-card p-5">
        <p className="mb-4 text-lg font-black">Cart Summary</p>
        <div className="mb-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Tax</span>
            <span>{formatCurrency(tax)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Shipping</span>
            <span>{shipping === 0 ? "Free" : formatCurrency(shipping)}</span>
          </div>
          <div className="flex justify-between border-t border-border pt-2 text-base font-semibold">
            <span>Total</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </div>

        <div className="mb-4">
          <p className="mb-1 text-xs text-muted-foreground">Free shipping progress</p>
          <div className="h-2 rounded-full bg-muted">
            <motion.div animate={{ width: `${progress}%` }} className="h-2 rounded-full bg-primary" />
          </div>
        </div>

        <div className="mb-4 flex gap-2">
          <Input placeholder="Coupon code" />
          <Button variant="secondary">Apply</Button>
        </div>

        <Button
          className="w-full"
          onClick={() => {
            if (user) {
              window.location.href = "/checkout";
              return;
            }
            localStorage.setItem("intendedPath", "/checkout");
            setShowAuthPrompt(true);
          }}
        >
          Proceed to Checkout
        </Button>
      </aside>

      <AnimatePresence>
        {showAuthPrompt ? (
          <>
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm"
              onClick={() => setShowAuthPrompt(false)}
              aria-label="Close auth prompt"
            />
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              className="fixed left-1/2 top-1/2 z-[60] w-[92%] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-card p-5"
            >
              <h3 className="text-lg font-black">Sign in required for checkout</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                You can browse and add to cart as guest. Please sign in or create an account to place order.
              </p>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <Link href="/login">
                  <Button className="w-full">Sign In</Button>
                </Link>
                <Link href="/register">
                  <Button className="w-full" variant="secondary">
                    Sign Up
                  </Button>
                </Link>
              </div>
              <button className="mt-3 text-xs text-muted-foreground underline" onClick={() => setShowAuthPrompt(false)}>
                Continue browsing as guest
              </button>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
