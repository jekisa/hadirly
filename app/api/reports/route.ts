import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { canManagePeople, getFreshSession } from "@/lib/auth";
import { getDateKey } from "@/lib/date";
import { connectMongo } from "@/lib/mongodb";
import { Attendance, User } from "@/lib/models";

type UserRef = {
  _id: Types.ObjectId;
};

type AttendanceReportDoc = {
  _id: Types.ObjectId;
  userId?: {
    name?: string;
    email?: string;
    department?: string;
  };
  checkInAt: Date;
  checkOutAt?: Date;
  status: "present" | "late" | "sick" | "leave";
  note?: string;
};

export async function GET(request: Request) {
  const session = await getFreshSession();
  if (!session || !canManagePeople(session.role)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  await connectMongo();
  const pageUrl = new URL(request.url);
  const page = Math.max(Number(pageUrl.searchParams.get("page") ?? 1), 1);
  const pageSize = Math.min(Math.max(Number(pageUrl.searchParams.get("pageSize") ?? 8), 1), 50);
  const q = pageUrl.searchParams.get("q")?.trim();

  const matchingUsers = q
    ? await User.find({
        tenantId: session.tenantId,
        $or: [
          { name: { $regex: q, $options: "i" } },
          { email: { $regex: q, $options: "i" } },
          { department: { $regex: q, $options: "i" } },
        ],
      })
        .select("_id")
        .lean<UserRef[]>()
    : [];

  const query = {
    tenantId: session.tenantId,
    ...(q
      ? {
          $or: [
            { userId: { $in: matchingUsers.map((user) => user._id) } },
            { note: { $regex: q, $options: "i" } },
          ],
        }
      : {}),
  };

  const [records, total, employeeCount, presentToday] = await Promise.all([
    Attendance.find(query)
      .populate("userId", "name email department")
      .sort({ checkInAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .lean<AttendanceReportDoc[]>(),
    Attendance.countDocuments(query),
    User.countDocuments({ tenantId: session.tenantId, isActive: true }),
    Attendance.countDocuments({ tenantId: session.tenantId, dateKey: getDateKey() }),
  ]);

  return NextResponse.json({
    employeeCount,
    presentToday,
    records: records.map((record) => {
      const user = record.userId;

      return {
        id: record._id.toString(),
        employeeName: user?.name || "-",
        email: user?.email || "",
        department: user?.department || "",
        checkInAt: record.checkInAt.toISOString(),
        checkOutAt: record.checkOutAt?.toISOString(),
        status: record.status,
        note: record.note || "",
      };
    }),
    total,
    page,
    pageSize,
    pageCount: Math.ceil(total / pageSize),
  });
}
