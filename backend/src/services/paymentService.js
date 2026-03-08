import Stripe from "stripe";
import { env } from "../config/env.js";
import { AppError } from "../utils/appError.js";

const stripe = env.stripeSecretKey ? new Stripe(env.stripeSecretKey) : null;

export async function createStripePaymentIntent({ amount, currency = "usd", metadata = {} }) {
  if (!stripe) {
    throw new AppError("Stripe is not configured", 400);
  }

  const intent = await stripe.paymentIntents.create({
    amount: Math.round(amount * 100),
    currency,
    metadata
  });
  return intent;
}

export async function createPayPalOrder() {
  if (!env.paypalClientId || !env.paypalClientSecret) {
    throw new AppError("PayPal is not configured", 400);
  }

  // Placeholder. Integrate PayPal SDK order creation in production.
  return { id: `PAYPAL_${Date.now()}`, status: "CREATED" };
}
