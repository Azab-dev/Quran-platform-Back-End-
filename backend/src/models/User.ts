import mongoose, { Schema, Document } from "mongoose";
import bcrypt from "bcryptjs";

export interface IUserDocument extends Document {
  name: string;
  email: string;
  password: string;
  role: "student" | "admin" | "teacher";
  points: number;
  avatar?: string;
  grade?: string;
  dateOfBirth?: Date;
  isActive: boolean;
  createdAt?: Date;           
  updatedAt?: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
  
}
const UserSchema = new Schema<IUserDocument>(
  {
    name: {
      type: String,
      required: [true, "الاسم مطلوب"],
      trim: true,
      minlength: [3, "الاسم يجب أن يكون 3 أحرف على الأقل"],
    },
    email: {
      type: String,
      required: [true, "البريد الإلكتروني مطلوب"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "البريد الإلكتروني غير صحيح"],
    },
    password: {
      type: String,
      required: [true, "كلمة المرور مطلوبة"],
      minlength: [6, "كلمة المرور يجب أن تكون 6 أحرف على الأقل"],
      select: false,
    },
    role: {
      type: String,
      enum: ["student", "admin" , "teacher"],
      default: "student",
    },
    points: {
      type: Number,
      default: 0,
      min: [0, "النقاط لا يمكن أن تكون سالبة"],
    },
    avatar: {
      type: String,
      default: null,
    },
    grade: {
      type: String,
      default: null,
    },
    dateOfBirth: {
      type: Date,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// تشفير الباسورد قبل الحفظ
UserSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Method للتحقق من الباسورد
UserSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  return await bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model<IUserDocument>("User", UserSchema);
