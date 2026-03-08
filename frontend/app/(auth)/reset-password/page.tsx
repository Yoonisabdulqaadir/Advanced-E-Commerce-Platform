"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { authService } from "@/services/auth";

export default function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  const submit = async () => {
    setPending(true);
    setMessage("");
    try {
      await authService.resetPassword(token, password);
      setMessage("Password updated. You can now login with your new password.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to reset password");
    } finally {
      setPending(false);
    }
  };

  return (
    <section className="container grid min-h-[70vh] place-items-center py-12">
      <Card className="w-full max-w-md">
        <h1 className="text-2xl font-black">Reset Password</h1>
        <p className="mt-1 text-sm text-muted-foreground">Set a new password for your account.</p>
        <div className="mt-5 space-y-3">
          <Input
            placeholder="New password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <Button className="w-full" onClick={submit} disabled={pending || !token || password.length < 8}>
            {pending ? "Updating..." : "Update Password"}
          </Button>
          {message ? <p className="text-xs text-muted-foreground">{message}</p> : null}
        </div>
      </Card>
    </section>
  );
}
