import mongoose from "mongoose";
import { env } from "../config/env.js";
import { User } from "../models/User.js";

async function seedAdmin() {
  await mongoose.connect(env.mongoUri);

  const adminEmail = "admin@novacart.com";
  const adminPassword = "Admin@12345";

  let admin = await User.findOne({ email: adminEmail }).select("+password");
  if (!admin) {
    admin = await User.create({
      name: "NovaCart Admin",
      email: adminEmail,
      password: adminPassword,
      role: "admin",
      emailVerified: true,
      isActive: true
    });
    // eslint-disable-next-line no-console
    console.log("Admin user created:", adminEmail);
  } else {
    admin.name = "NovaCart Admin";
    admin.role = "admin";
    admin.emailVerified = true;
    admin.isActive = true;
    admin.password = adminPassword;
    await admin.save();
    // eslint-disable-next-line no-console
    console.log("Admin user updated:", adminEmail);
  }

  // eslint-disable-next-line no-console
  console.log("Login password:", adminPassword);
  await mongoose.disconnect();
}

seedAdmin()
  .then(() => process.exit(0))
  .catch(async (error) => {
    // eslint-disable-next-line no-console
    console.error("Failed to seed admin:", error.message);
    await mongoose.disconnect();
    process.exit(1);
  });
