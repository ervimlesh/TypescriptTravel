import mongoose, { Schema, Document, Model } from "mongoose";

/* =========================
   User Interface
========================= */
export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  phone: string;
  otp?: string | null;
  otpExpires?: Date | null;
  role?: number;
  createdAt: Date;
  updatedAt: Date;
}

/* =========================
   User Schema
========================= */
const userSchema: Schema<IUser> = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
      unique: true,
    },
    otp: {
      type: String,
      default: null,
    },
    otpExpires: {
      type: Date,
      default: null,
    },
    role: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

/* =========================
   Export Model
========================= */
const User: Model<IUser> = mongoose.model<IUser>("Users", userSchema);
export default User;
