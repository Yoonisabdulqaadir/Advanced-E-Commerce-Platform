import type { Metadata } from "next";
import { CheckoutFlow } from "@/components/cart/checkout-flow";

export const metadata: Metadata = {
  title: "Checkout | NovaCart"
};

export default function CheckoutPage() {
  return (
    <section className="container py-10">
      <h1 className="mb-6 text-3xl font-black">Secure Checkout</h1>
      <CheckoutFlow />
    </section>
  );
}
