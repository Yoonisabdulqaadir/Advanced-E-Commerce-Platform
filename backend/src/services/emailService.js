import nodemailer from "nodemailer";
import { env } from "../config/env.js";

let transporter = null;

function getTransporter() {
  if (!env.smtpHost || !env.smtpUser || !env.smtpPass) return null;
  if (transporter) return transporter;

  transporter = nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: false,
    auth: {
      user: env.smtpUser,
      pass: env.smtpPass
    }
  });

  return transporter;
}

export async function sendEmail({ to, subject, html }) {
  const client = getTransporter();
  if (!client) return;

  await client.sendMail({
    from: env.emailFrom,
    to,
    subject,
    html
  });
}

export async function sendOrderConfirmationEmail(to, order) {
  const html = `
    <h2>Your order is confirmed</h2>
    <p>Order ID: ${order._id}</p>
    <p>Total: $${order.total.toFixed(2)}</p>
    <p>Status: ${order.status}</p>
  `;
  await sendEmail({ to, subject: "Order Confirmation", html });
}
