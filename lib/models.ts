import mongoose, { Schema, Types } from "mongoose";

export type Role = "owner" | "admin" | "employee";

export type TenantDocument = {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  plan: "trial" | "starter" | "growth" | "enterprise";
  subscriptionStatus: "trialing" | "active" | "past_due" | "canceled";
  trialEndsAt?: Date;
  subscriptionEndsAt?: Date;
  timezone: string;
  createdAt: Date;
  updatedAt: Date;
};

export type PaymentDocument = {
  _id: Types.ObjectId;
  tenantId: Types.ObjectId;
  plan: "starter" | "growth" | "enterprise";
  invoiceNumber: string;
  amount: number;
  currency: "IDR";
  provider: "hadirly-sandbox";
  providerReference: string;
  checkoutUrl: string;
  status: "pending" | "paid" | "failed" | "expired";
  paidAt?: Date;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
};

export type UserDocument = {
  _id: Types.ObjectId;
  tenantId: Types.ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  department?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type AttendanceDocument = {
  _id: Types.ObjectId;
  tenantId: Types.ObjectId;
  userId: Types.ObjectId;
  dateKey: string;
  checkInAt: Date;
  checkOutAt?: Date;
  status: "present" | "late" | "sick" | "leave";
  note?: string;
  location?: {
    latitude?: number;
    longitude?: number;
    address?: string;
  };
  createdAt: Date;
  updatedAt: Date;
};

const TenantSchema = new Schema<TenantDocument>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    plan: { type: String, enum: ["trial", "starter", "growth", "enterprise"], default: "trial" },
    subscriptionStatus: {
      type: String,
      enum: ["trialing", "active", "past_due", "canceled"],
      default: "trialing",
    },
    trialEndsAt: { type: Date },
    subscriptionEndsAt: { type: Date },
    timezone: { type: String, default: "Asia/Jakarta" },
  },
  { timestamps: true }
);

const UserSchema = new Schema<UserDocument>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["owner", "admin", "employee"], default: "employee" },
    department: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

UserSchema.index({ tenantId: 1, email: 1 }, { unique: true });

const AttendanceSchema = new Schema<AttendanceDocument>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    dateKey: { type: String, required: true, index: true },
    checkInAt: { type: Date, required: true },
    checkOutAt: { type: Date },
    status: { type: String, enum: ["present", "late", "sick", "leave"], default: "present" },
    note: { type: String, trim: true },
    location: {
      latitude: Number,
      longitude: Number,
      address: String,
    },
  },
  { timestamps: true }
);

AttendanceSchema.index({ tenantId: 1, userId: 1, dateKey: 1 }, { unique: true });

const PaymentSchema = new Schema<PaymentDocument>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    plan: { type: String, enum: ["starter", "growth", "enterprise"], required: true },
    invoiceNumber: { type: String, required: true, unique: true },
    amount: { type: Number, required: true },
    currency: { type: String, enum: ["IDR"], default: "IDR" },
    provider: { type: String, enum: ["hadirly-sandbox"], default: "hadirly-sandbox" },
    providerReference: { type: String, required: true },
    checkoutUrl: { type: String, required: true },
    status: { type: String, enum: ["pending", "paid", "failed", "expired"], default: "pending" },
    paidAt: { type: Date },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

export const Tenant =
  mongoose.models.Tenant || mongoose.model<TenantDocument>("Tenant", TenantSchema);

export const User =
  mongoose.models.User || mongoose.model<UserDocument>("User", UserSchema);

export const Attendance =
  mongoose.models.Attendance ||
  mongoose.model<AttendanceDocument>("Attendance", AttendanceSchema);

export const Payment =
  mongoose.models.Payment || mongoose.model<PaymentDocument>("Payment", PaymentSchema);
