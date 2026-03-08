import type { Metadata } from "next";
import { AuthForm } from "@/components/layout/auth-form";

export const metadata: Metadata = {
  title: "Login | NovaCart"
};

export default function LoginPage() {
  return (
    <section className="container grid min-h-[70vh] place-items-center py-12">
      <AuthForm mode="login" />
    </section>
  );
}
