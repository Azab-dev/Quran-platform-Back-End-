import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User";

// Helper function لتوليد JWT Token
const generateToken = (id: string, role: string): string => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET as string,
    { expiresIn: process.env.JWT_EXPIRE || "30d" } as jwt.SignOptions
  );
};
// @desc    تسجيل مستخدم جديد
// @route   POST /api/auth/register
// @access  Public
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, grade } = req.body;

    // 1. تحقق من وجود المستخدم
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      res.status(400).json({
        success: false,
        message: "البريد الإلكتروني مستخدم بالفعل",
      });
      return;
    }

    // 2. إنشاء المستخدم
    const user = await User.create({
      name,
      email,
      password,
      grade,
      role: "student",
      points: 0,
      isActive: true,
    });

    // 3. توليد Token
    const token = generateToken(user._id.toString(), user.role);

    // 4. الرد
    res.status(201).json({
      success: true,
      message: "تم التسجيل بنجاح",
      data: {
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          points: user.points,
          grade: user.grade,
        },
        token,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "خطأ في التسجيل",
      error: error.message,
    });
  }
};

// @desc    تسجيل الدخول
// @route   POST /api/auth/login
// @access  Public
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // 1. البحث عن المستخدم (مع الباسورد)
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      res.status(401).json({
        success: false,
        message: "البريد الإلكتروني أو كلمة المرور غير صحيحة",
      });
      return;
    }

    // 2. التحقق من الباسورد
    const isPasswordCorrect = await user.comparePassword(password);

    if (!isPasswordCorrect) {
      res.status(401).json({
        success: false,
        message: "البريد الإلكتروني أو كلمة المرور غير صحيحة",
      });
      return;
    }

    // 3. التحقق من أن الحساب نشط
    if (!user.isActive) {
      res.status(403).json({
        success: false,
        message: "حسابك غير نشط. يرجى التواصل مع الإدارة",
      });
      return;
    }

    // 4. توليد Token
    const token = generateToken(user._id.toString(), user.role);

    // 5. الرد
    res.status(200).json({
      success: true,
      message: "تم تسجيل الدخول بنجاح",
      data: {
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          points: user.points,
          grade: user.grade,
          avatar: user.avatar,
        },
        token,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "خطأ في تسجيل الدخول",
      error: error.message,
    });
  }
};

// @desc    الحصول على بيانات المستخدم الحالي
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!(req as any).user) {
      res.status(401).json({
        success: false,
        message: "غير مصرح لك بالوصول",
      });
      return;
    }

    const user = await User.findById((req as any).user._id).select("-password");
    
    if (!user) {
      res.status(404).json({
        success: false,
        message: "المستخدم غير موجود",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          points: user.points,
          grade: user.grade,
          avatar: user.avatar,
          dateOfBirth: user.dateOfBirth,
          isActive: user.isActive,
          createdAt: user.createdAt,
        },
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "خطأ في جلب البيانات",
      error: error.message,
    });
  }
};

// @desc    تسجيل الخروج
// @route   POST /api/auth/logout
// @access  Private
export const logout = async (req: Request, res: Response): Promise<void> => {
  // في JWT مفيش logout من الـ Backend
  // الـ Frontend بيمسح الـ Token من عنده
  res.status(200).json({
    success: true,
    message: "تم تسجيل الخروج بنجاح",
  });
};

