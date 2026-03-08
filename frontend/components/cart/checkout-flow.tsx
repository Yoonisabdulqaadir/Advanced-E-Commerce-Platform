"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, ChevronLeft, ChevronRight, CreditCard, Truck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { checkoutSchema } from "@/lib/validations";
import { useCart } from "@/context/cart-context";
import { formatCurrency } from "@/lib/utils";
import { orderService } from "@/services/orders";
import { z } from "zod";

type CheckoutValues = z.infer<typeof checkoutSchema>;
const steps = ["Shipping", "Payment", "Review", "Confirmation"] as const;

export function CheckoutFlow() {
  const [step, setStep] = useState(0);
  const [pending, setPending] = useState(false);
  const [payment, setPayment] = useState<"stripe" | "paypal" | "cod">("stripe");
  const { items, subtotal, clear } = useCart();

  const {
    register,
    handleSubmit,
    formState: { errors },
    getValues
  } = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      country: "",
      postalCode: ""
    }
  });

  const tax = subtotal * 0.08;
  const shipping = subtotal > 150 ? 0 : 12;
  const total = useMemo(() => subtotal + tax + shipping, [subtotal, tax, shipping]);

  const placeOrder = handleSubmit(async (values) => {
    setPending(true);
    try {
      await orderService.checkout({
        items: items.map((item) => ({
          product: item.product._id,
          quantity: item.quantity
        })),
        shippingAddress: values,
        paymentMethod: payment
      });
      clear();
      setStep(3);
    } catch {
      // no-op fallback for scaffold mode
    } finally {
      setPending(false);
    }
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <section className="space-y-5 rounded-2xl border border-border bg-card p-5">
        <div className="flex items-center justify-between gap-2">
          {steps.map((item, index) => (
            <div key={item} className="flex flex-1 items-center gap-2">
              <div
                className={`grid h-8 w-8 place-items-center rounded-full text-xs font-semibold ${
                  index <= step ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                }`}
              >
                {index + 1}
              </div>
              <p className="hidden text-xs sm:block">{item}</p>
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.2 }}
          >
            {step === 0 ? (
              <form className="grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Input placeholder="Full name" {...register("fullName")} />
                  {errors.fullName ? <p className="text-xs text-danger">{errors.fullName.message}</p> : null}
                </div>
                <div>
                  <Input placeholder="Email" {...register("email")} />
                  {errors.email ? <p className="text-xs text-danger">{errors.email.message}</p> : null}
                </div>
                <div>
                  <Input placeholder="Phone" {...register("phone")} />
                  {errors.phone ? <p className="text-xs text-danger">{errors.phone.message}</p> : null}
                </div>
                <div className="sm:col-span-2">
                  <Input placeholder="Address" {...register("address")} />
                  {errors.address ? <p className="text-xs text-danger">{errors.address.message}</p> : null}
                </div>
                <div>
                  <Input placeholder="City" {...register("city")} />
                </div>
                <div>
                  <Input placeholder="Country" {...register("country")} />
                </div>
                <div>
                  <Input placeholder="Postal code" {...register("postalCode")} />
                </div>
              </form>
            ) : null}

            {step === 1 ? (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">Select payment method</p>
                {(["stripe", "paypal", "cod"] as const).map((method) => (
                  <label key={method} className="flex items-center gap-2 rounded-xl border border-border p-3 text-sm">
                    <input type="radio" checked={payment === method} onChange={() => setPayment(method)} />
                    {method === "stripe" ? <CreditCard className="h-4 w-4" /> : <Truck className="h-4 w-4" />}
                    {method.toUpperCase()}
                  </label>
                ))}
              </div>
            ) : null}

            {step === 2 ? (
              <div className="space-y-4">
                <h3 className="font-semibold">Review your order</h3>
                <div className="space-y-2 text-sm">
                  {items.map((item) => (
                    <div key={item.product._id} className="flex justify-between">
                      <span>
                        {item.product.name} x{item.quantity}
                      </span>
                      <span>{formatCurrency((item.product.discountPrice ?? item.product.price) * item.quantity)}</span>
                    </div>
                  ))}
                </div>
                <div className="rounded-xl border border-border p-3 text-sm">
                  <p className="font-medium">{getValues("fullName") || "Customer"}</p>
                  <p className="text-muted-foreground">{getValues("address")}</p>
                </div>
              </div>
            ) : null}

            {step === 3 ? (
              <div className="grid place-items-center gap-3 py-8 text-center">
                <motion.div initial={{ scale: 0.7 }} animate={{ scale: 1 }} className="rounded-full bg-success/20 p-3">
                  <CheckCircle2 className="h-10 w-10 text-success" />
                </motion.div>
                <h3 className="text-xl font-black">Order Confirmed</h3>
                <p className="text-sm text-muted-foreground">A confirmation email has been sent. Thank you for shopping with NovaCart.</p>
                <Button onClick={() => (window.location.href = "/products")}>Continue Shopping</Button>
              </div>
            ) : null}
          </motion.div>
        </AnimatePresence>

        {step < 3 ? (
          <div className="flex justify-between">
            <Button variant="secondary" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>
              <ChevronLeft className="mr-1 h-4 w-4" />
              Back
            </Button>
            {step < 2 ? (
              <Button onClick={() => setStep((s) => s + 1)}>
                Next
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            ) : (
              <Button onClick={placeOrder} disabled={pending || !items.length}>
                {pending ? "Placing order..." : "Place Order"}
              </Button>
            )}
          </div>
        ) : null}
      </section>

      <aside className="h-fit rounded-2xl border border-border bg-card p-5">
        <p className="mb-4 text-lg font-black">Summary</p>
        <div className="space-y-2 text-sm">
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
          <div className="flex justify-between border-t border-border pt-2 font-semibold">
            <span>Total</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
