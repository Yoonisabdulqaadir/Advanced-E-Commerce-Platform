"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/cart-context";
import { useAuth } from "@/context/auth-context";
import { formatCurrency } from "@/lib/utils";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CartDrawer({ open, onClose }: CartDrawerProps) {
  const { user } = useAuth();
  const { items, subtotal, removeItem } = useCart();

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.button
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            aria-label="Close cart"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-border bg-background p-5"
          >
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-lg font-bold">Your Cart</h3>
              <Button variant="ghost" size="icon" onClick={onClose}>
                <X className="h-5 w-5" />
              </Button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto">
              {items.map((item) => (
                <motion.div
                  layout
                  key={item.product._id}
                  className="flex items-center justify-between rounded-xl border border-border p-3"
                >
                  <div>
                    <p className="text-sm font-medium">{item.product.name}</p>
                    <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">
                      {formatCurrency((item.product.discountPrice ?? item.product.price) * item.quantity)}
                    </p>
                    <button className="text-xs text-danger" onClick={() => removeItem(item.product._id)}>
                      Remove
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="mt-6 border-t border-border pt-4">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Subtotal</span>
                <span className="text-lg font-bold">{formatCurrency(subtotal)}</span>
              </div>
              <Button
                className="w-full"
                onClick={() => {
                  localStorage.setItem("intendedPath", "/checkout");
                  window.location.href = user ? "/checkout" : "/login";
                }}
              >
                Checkout
              </Button>
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}
