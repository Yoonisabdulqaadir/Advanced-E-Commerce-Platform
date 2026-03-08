"use client";

import Link from "next/link";
import { Menu, Search, ShoppingCart, UserCircle2 } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/cart-context";
import { useAuth } from "@/context/auth-context";
import { CartDrawer } from "@/components/cart/cart-drawer";

const links = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Shop" },
  { href: "/suppliers", label: "Suppliers" },
  { href: "/cart", label: "Cart" },
  { href: "/checkout", label: "Checkout" }
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { items } = useCart();
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/75 backdrop-blur-xl">
      <nav className="container flex h-16 items-center justify-between">
        <Link href="/" className="text-lg font-black tracking-tight">
          NovaCart
        </Link>

        <div className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="text-sm text-muted-foreground transition hover:text-foreground">
              {link.label}
            </Link>
          ))}
          {user?.role === "admin" ? (
            <Link href="/admin" className="text-sm text-muted-foreground transition hover:text-foreground">
              Dashboard
            </Link>
          ) : null}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <Button variant="ghost" size="icon" aria-label="search">
            <Search className="h-5 w-5" />
          </Button>
          <div className="relative">
            <Button variant="ghost" size="icon" aria-label="cart" onClick={() => setDrawerOpen(true)}>
              <ShoppingCart className="h-5 w-5" />
            </Button>
            {items.length > 0 ? (
              <span className="absolute -right-1 -top-1 rounded-full bg-accent px-1.5 text-[10px] font-bold text-accent-foreground">
                {items.length}
              </span>
            ) : null}
          </div>
          <ThemeToggle />
          <Link href={user ? "/profile" : "/login"}>
            <Button variant="ghost" size="icon" aria-label="account">
              <UserCircle2 className="h-5 w-5" />
            </Button>
          </Link>
        </div>

        <Button className="md:hidden" variant="ghost" size="icon" onClick={() => setOpen((prev) => !prev)}>
          <Menu className="h-5 w-5" />
        </Button>
      </nav>

      <motion.div
        initial={false}
        animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
        className="overflow-hidden border-t border-border md:hidden"
      >
        <div className="container flex flex-col gap-3 py-3">
          {links.map((link) => (
            <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="text-sm">
              {link.label}
            </Link>
          ))}
        </div>
      </motion.div>

      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-background/90 backdrop-blur md:hidden">
        <div className="container flex items-center justify-between py-2">
          <Link href="/" className="text-xs">
            Home
          </Link>
          <Link href="/products" className="text-xs">
            Shop
          </Link>
          <button className="text-xs" onClick={() => setDrawerOpen(true)}>
            Cart ({items.length})
          </button>
          {user?.role === "admin" ? (
            <Link href="/admin" className="text-xs">
              Dashboard
            </Link>
          ) : null}
          <Link href={user ? "/profile" : "/login"} className="text-xs">
            Account
          </Link>
        </div>
      </div>
      <CartDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </header>
  );
}
