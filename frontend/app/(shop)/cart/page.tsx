import type { Metadata } from "next";
import { CartPageView } from "@/components/cart/cart-page";

export const metadata: Metadata = {
  title: "Cart | NovaCart"
};

export default function CartPage() {
  return (
    <section className="container py-10">
      <h1 className="mb-6 text-3xl font-black">Shopping Cart</h1>
      <CartPageView />
    </section>
  );
}
