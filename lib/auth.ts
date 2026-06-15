import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { Types } from "mongoose";
import { connectMongo } from "@/lib/mongodb";
import { Tenant, User } from "@/lib/models";

const cookieName = "absensi_session";

export type SessionUser = {
  id: string;
  tenantId: string;
  tenantName: string;
  name: string;
  email: string;
  role: "owner" | "admin" | "employee";
};

type SessionDbUser = {
  _id: Types.ObjectId;
  tenantId: Types.ObjectId;
  name: string;
  email: string;
  role: SessionUser["role"];
  isActive: boolean;
};

type SessionDbTenant = {
  _id: Types.ObjectId;
  name: string;
};

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET belum diatur di environment.");
  }
  return new TextEncoder().encode(secret);
}

export async function createSession(user: SessionUser) {
  const token = await new SignJWT(user)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());

  const cookieStore = await cookies();
  cookieStore.set(cookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete(cookieName);
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(cookieName)?.value;
  if (!token) return null;

  try {
    const verified = await jwtVerify(token, getSecret());
    const payload = verified.payload as SessionUser;
    return payload;
  } catch {
    return null;
  }
}

export async function getFreshSession(): Promise<SessionUser | null> {
  const session = await getSession();
  if (!session) return null;

  await connectMongo();
  const user = await User.findById(session.id).lean<SessionDbUser | null>();
  if (!user || !user.isActive) return null;

  const tenant = await Tenant.findById(user.tenantId).lean<SessionDbTenant | null>();
  if (!tenant) return null;

  return {
    id: user._id.toString(),
    tenantId: user.tenantId.toString(),
    tenantName: tenant.name,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export function canManagePeople(role: SessionUser["role"]) {
  return role === "owner" || role === "admin";
}
