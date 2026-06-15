import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { Types } from "mongoose";
import { z } from "zod";
import { canManagePeople, getFreshSession } from "@/lib/auth";
import { connectMongo } from "@/lib/mongodb";
import { User } from "@/lib/models";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(["admin", "employee"]).default("employee"),
  department: z.string().optional(),
});

type EmployeeDoc = {
  _id: Types.ObjectId;
  name: string;
  email: string;
  department?: string;
  role: string;
  isActive: boolean;
};

export async function GET(request: Request) {
  const session = await getFreshSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  await connectMongo();
  const pageUrl = new URL(request.url);
  const page = Math.max(Number(pageUrl.searchParams.get("page") ?? 1), 1);
  const pageSize = Math.min(Math.max(Number(pageUrl.searchParams.get("pageSize") ?? 8), 1), 50);
  const q = pageUrl.searchParams.get("q")?.trim();
  const query = {
    tenantId: session.tenantId,
    ...(q
      ? {
          $or: [
            { name: { $regex: q, $options: "i" } },
            { email: { $regex: q, $options: "i" } },
            { department: { $regex: q, $options: "i" } },
          ],
        }
      : {}),
  };

  const [employees, total] = await Promise.all([
    User.find(query)
      .select("-passwordHash")
      .sort({ createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .lean<EmployeeDoc[]>(),
    User.countDocuments(query),
  ]);

  return NextResponse.json({
    employees: employees.map((employee) => ({
      id: employee._id.toString(),
      name: employee.name,
      email: employee.email,
      department: employee.department || "",
      role: employee.role,
      isActive: employee.isActive,
    })),
    total,
    page,
    pageSize,
    pageCount: Math.ceil(total / pageSize),
  });
}

export async function POST(request: Request) {
  const session = await getFreshSession();
  if (!session || !canManagePeople(session.role)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ message: "Data karyawan tidak valid." }, { status: 400 });
  }

  await connectMongo();
  const user = await User.create({
    tenantId: session.tenantId,
    name: parsed.data.name,
    email: parsed.data.email,
    passwordHash: await bcrypt.hash(parsed.data.password, 12),
    role: parsed.data.role,
    department: parsed.data.department,
    isActive: true,
  });

  const employee = await User.findById(user._id).select("-passwordHash").lean();
  return NextResponse.json({ employee }, { status: 201 });
}
