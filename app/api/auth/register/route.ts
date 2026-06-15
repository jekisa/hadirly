import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { createSession } from "@/lib/auth";
import { connectMongo } from "@/lib/mongodb";
import { Tenant, User } from "@/lib/models";

const schema = z.object({
  companyName: z.string().min(2),
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  plan: z.enum(["trial", "starter", "growth", "enterprise"]).default("trial"),
});

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ message: "Data pendaftaran tidak valid." }, { status: 400 });
  }

  await connectMongo();
  const { companyName, name, email, password, plan } = parsed.data;
  const baseSlug = slugify(companyName);
  const slug = `${baseSlug}-${Math.random().toString(36).slice(2, 7)}`;
  const trialEndsAt = new Date();
  trialEndsAt.setDate(trialEndsAt.getDate() + 14);
  const subscriptionEndsAt = new Date();
  subscriptionEndsAt.setDate(subscriptionEndsAt.getDate() + 30);

  const tenant = await Tenant.create({
    name: companyName,
    slug,
    plan,
    subscriptionStatus: plan === "trial" ? "trialing" : "active",
    trialEndsAt: plan === "trial" ? trialEndsAt : undefined,
    subscriptionEndsAt: plan === "trial" ? undefined : subscriptionEndsAt,
    timezone: "Asia/Jakarta",
  });

  const user = await User.create({
    tenantId: tenant._id,
    name,
    email,
    passwordHash: await bcrypt.hash(password, 12),
    role: "owner",
    isActive: true,
  });

  await createSession({
    id: user._id.toString(),
    tenantId: tenant._id.toString(),
    tenantName: tenant.name,
    name: user.name,
    email: user.email,
    role: user.role,
  });

  return NextResponse.json({ ok: true });
}
