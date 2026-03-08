"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Card } from "@/components/ui/card";
import { api } from "@/services/api";

export default function VerifyEmailPage() {
  const params = useSearchParams();
  const token = params.get("token");
  const [message, setMessage] = useState("Verifying your email...");

  useEffect(() => {
    const verify = async () => {
      if (!token) {
        setMessage("Invalid verification token.");
        return;
      }
      try {
        await api.get(`/auth/verify-email?token=${encodeURIComponent(token)}`);
        setMessage("Email verified successfully. You can now continue shopping.");
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Verification failed");
      }
    };
    verify();
  }, [token]);

  return (
    <section className="container grid min-h-[70vh] place-items-center py-12">
      <Card className="max-w-md text-center">
        <h1 className="text-2xl font-black">Email Verification</h1>
        <p className="mt-3 text-sm text-muted-foreground">{message}</p>
      </Card>
    </section>
  );
}
