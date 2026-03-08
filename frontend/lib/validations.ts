import { z } from "zod";

export const authSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").optional(),
  email: z.string().email("A valid email is required"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Use at least one uppercase letter")
    .regex(/[a-z]/, "Use at least one lowercase letter")
    .regex(/[0-9]/, "Use at least one number")
});

export const loginSchema = z.object({
  email: z.string().email("A valid email is required"),
  password: z.string().min(8, "Password is required")
});

export const registerSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("A valid email is required"),
    password: authSchema.shape.password,
    role: z.enum(["customer", "vendor"]),
    phone: z.string().min(7, "Phone is required"),
    country: z.string().min(2, "Country is required"),
    companyName: z.string().optional(),
    businessType: z.string().optional()
  })
  .refine((values) => (values.role === "vendor" ? !!values.companyName?.trim() : true), {
    path: ["companyName"],
    message: "Company name is required for supplier accounts"
  });

export const checkoutSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(8),
  address: z.string().min(8),
  city: z.string().min(2),
  country: z.string().min(2),
  postalCode: z.string().min(3)
});
