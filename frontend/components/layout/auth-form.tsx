"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { loginSchema, registerSchema } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/auth-context";

interface AuthFormValues {
  role: "customer" | "vendor";
  name: string;
  email: string;
  phone: string;
  country: string;
  companyName?: string;
  businessType?: string;
  password: string;
}

interface AuthFormProps {
  mode: "login" | "register";
}

export function AuthForm({ mode }: AuthFormProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const searchParams = useSearchParams();
  const { login, register } = useAuth();
  const isRegister = mode === "register";
  const schema = isRegister ? registerSchema : loginSchema;

  const {
    register: field,
    handleSubmit,
    setValue,
    watch,
    formState: { errors }
  } = useForm<AuthFormValues>({
    resolver: zodResolver(schema as never),
    defaultValues: {
      role: "customer",
      name: "",
      email: "",
      phone: "",
      country: "",
      companyName: "",
      businessType: "",
      password: ""
    }
  });

  const selectedRole = watch("role");

  useEffect(() => {
    const nextPath = searchParams.get("next");
    const roleParam = searchParams.get("role");
    if (nextPath) {
      localStorage.setItem("intendedPath", nextPath);
    }
    if (isRegister && roleParam && (roleParam === "customer" || roleParam === "vendor")) {
      setValue("role", roleParam);
    }
  }, [isRegister, searchParams, setValue]);

  const onSubmit = handleSubmit(async (values) => {
    if (isRegister && !acceptTerms) {
      setError("Please accept terms and privacy policy.");
      return;
    }

    setPending(true);
    setError("");

    try {
      let role: "admin" | "customer" | "vendor" = "customer";
      if (isRegister) {
        const user = await register({
          name: values.name,
          email: values.email,
          password: values.password,
          role: values.role,
          phone: values.phone,
          country: values.country,
          companyName: values.role === "vendor" ? values.companyName : undefined,
          businessType: values.role === "vendor" ? values.businessType : undefined
        });
        role = user.role;
      } else {
        const user = await login(values.email, values.password);
        role = user.role;
      }
      const intendedPath = localStorage.getItem("intendedPath");
      if (intendedPath) {
        localStorage.removeItem("intendedPath");
        window.location.href = intendedPath;
        return;
      }
      window.location.href = role === "admin" ? "/admin" : "/";
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "Authentication failed");
    } finally {
      setPending(false);
    }
  });

  return (
    <Card className="mx-auto w-full max-w-xl">
      <AnimatePresence mode="wait">
        <motion.div
          key={mode}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          <h1 className="mb-1 text-2xl font-black">{isRegister ? "Create B2B Account" : "Welcome Back"}</h1>
          <p className="mb-6 text-sm text-muted-foreground">
            {isRegister
              ? "Sign up as a buyer or supplier to continue RFQ and checkout."
              : "Sign in to continue checkout, orders, and supplier communication."}
          </p>

          <form className="space-y-4" onSubmit={onSubmit}>
            {isRegister ? (
              <>
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">Account type</label>
                  <select
                    {...field("role")}
                    className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none"
                  >
                    <option value="customer">Buyer</option>
                    <option value="vendor">Supplier</option>
                  </select>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Input placeholder="Full name" {...field("name")} />
                    {errors.name ? <p className="mt-1 text-xs text-danger">{errors.name.message}</p> : null}
                  </div>
                  <div>
                    <Input placeholder="Phone number" {...field("phone")} />
                    {errors.phone ? <p className="mt-1 text-xs text-danger">{errors.phone.message}</p> : null}
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Input placeholder="Country" {...field("country")} />
                    {errors.country ? <p className="mt-1 text-xs text-danger">{errors.country.message}</p> : null}
                  </div>
                  <div>
                    <Input placeholder="Business type (Importer, Distributor...)" {...field("businessType")} />
                  </div>
                </div>
                {selectedRole === "vendor" ? (
                  <div>
                    <Input placeholder="Company name" {...field("companyName")} />
                    {errors.companyName ? <p className="mt-1 text-xs text-danger">{errors.companyName.message}</p> : null}
                  </div>
                ) : null}
              </>
            ) : null}

            <div>
              <Input placeholder="Email" type="email" autoComplete="email" {...field("email")} />
              {errors.email ? <p className="mt-1 text-xs text-danger">{errors.email.message}</p> : null}
            </div>
            <div>
              <Input placeholder="Password" type="password" autoComplete={isRegister ? "new-password" : "current-password"} {...field("password")} />
              {errors.password ? <p className="mt-1 text-xs text-danger">{errors.password.message}</p> : null}
            </div>

            {isRegister ? (
              <label className="flex items-center gap-2 text-xs text-muted-foreground">
                <input type="checkbox" checked={acceptTerms} onChange={(event) => setAcceptTerms(event.target.checked)} />
                I accept terms and privacy policy.
              </label>
            ) : null}

            {error ? <p className="rounded-lg bg-danger/10 px-3 py-2 text-xs text-danger">{error}</p> : null}

            <Button className="w-full" disabled={pending}>
              {pending ? "Please wait..." : isRegister ? "Create Account" : "Login"}
            </Button>
            {!isRegister ? (
              <Link href="/forgot-password" className="block text-right text-xs font-medium text-primary">
                Forgot password?
              </Link>
            ) : null}
          </form>

          <p className="mt-5 text-center text-sm text-muted-foreground">
            {isRegister ? "Already have an account?" : "New here?"}{" "}
            <Link href={isRegister ? "/login" : "/register"} className="font-semibold text-primary">
              {isRegister ? "Login" : "Register"}
            </Link>
          </p>
          <p className="mt-2 text-center text-xs text-muted-foreground">
            Continue browsing as guest?{" "}
            <Link href="/products" className="font-semibold text-primary">
              Browse Products
            </Link>
          </p>
        </motion.div>
      </AnimatePresence>
    </Card>
  );
}
