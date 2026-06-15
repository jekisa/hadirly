import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { createSession } from "@/lib/auth";
import { connectMongo } from "@/lib/mongodb";
import { Tenant, User } from "@/lib/models";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ message: "Email atau password tidak valid." }, { status: 400 });
  }

  await connectMongo();
  const user = await User.findOne({ email: parsed.data.email.toLowerCase(), isActive: true });
  if (!user) {
    return NextResponse.json({ message: "Email atau password salah." }, { status: 401 });
  }

  const passwordMatches = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!passwordMatches) {
    return NextResponse.json({ message: "Email atau password salah." }, { status: 401 });
  }

  const tenant = await Tenant.findById(user.tenantId);
  if (!tenant) {
    return NextResponse.json({ message: "Tenant tidak ditemukan." }, { status: 401 });
  }

  await createSession({
    id: user._id.toString(),
    tenantId: user.tenantId.toString(),
    tenantName: tenant.name,
    name: user.name,
    email: user.email,
    role: user.role,
  });

  return NextResponse.json({ ok: true });
}
