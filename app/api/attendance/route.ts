import { NextResponse } from "next/server";
import { z } from "zod";
import { getFreshSession } from "@/lib/auth";
import { getDateKey } from "@/lib/date";
import { connectMongo } from "@/lib/mongodb";
import { Attendance } from "@/lib/models";

const schema = z.object({
  type: z.enum(["check-in", "check-out"]),
  note: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  address: z.string().optional(),
});

export async function GET() {
  const session = await getFreshSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  await connectMongo();
  const dateKey = getDateKey();
  const attendance = await Attendance.findOne({
    tenantId: session.tenantId,
    userId: session.id,
    dateKey,
  }).lean();

  return NextResponse.json({ attendance });
}

export async function POST(request: Request) {
  const session = await getFreshSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ message: "Payload absensi tidak valid." }, { status: 400 });
  }

  await connectMongo();
  const dateKey = getDateKey();
  const now = new Date();
  const current = await Attendance.findOne({
    tenantId: session.tenantId,
    userId: session.id,
    dateKey,
  });

  if (parsed.data.type === "check-in") {
    if (current) {
      return NextResponse.json({ message: "Anda sudah check-in hari ini." }, { status: 409 });
    }

    const hour = Number(
      new Intl.DateTimeFormat("id-ID", {
        hour: "2-digit",
        hour12: false,
        timeZone: "Asia/Jakarta",
      }).format(now)
    );

    const attendance = await Attendance.create({
      tenantId: session.tenantId,
      userId: session.id,
      dateKey,
      checkInAt: now,
      status: hour >= 9 ? "late" : "present",
      note: parsed.data.note,
      location: {
        latitude: parsed.data.latitude,
        longitude: parsed.data.longitude,
        address: parsed.data.address,
      },
    });

    return NextResponse.json({ attendance });
  }

  if (!current) {
    return NextResponse.json({ message: "Check-in dulu sebelum check-out." }, { status: 409 });
  }

  if (current.checkOutAt) {
    return NextResponse.json({ message: "Anda sudah check-out hari ini." }, { status: 409 });
  }

  current.checkOutAt = now;
  if (parsed.data.note) current.note = parsed.data.note;
  await current.save();

  return NextResponse.json({ attendance: current });
}
