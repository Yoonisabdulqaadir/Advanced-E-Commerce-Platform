"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { authService } from "@/services/auth";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  const submit = async () => {
    setPending(true);
    setMessage("");
    try {
      await authService.forgotPassword(email);
      setMessage("If your email exists, reset instructions were sent.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to send reset email");
    } finally {
      setPending(false);
    }
  };

  return (
    <section className="container grid min-h-[70vh] place-items-center py-12">
      <Card className="w-full max-w-md">
        <h1 className="text-2xl font-black">Forgot Password</h1>
        <p className="mt-1 text-sm text-muted-foreground">Enter your email to receive reset instructions.</p>
        <div className="mt-5 space-y-3">
          <Input placeholder="Email address" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          <Button className="w-full" onClick={submit} disabled={pending || !email}>
            {pending ? "Sending..." : "Send Reset Link"}
          </Button>
          {message ? <p className="text-xs text-muted-foreground">{message}</p> : null}
        </div>
      </Card>
    </section>
  );
}
