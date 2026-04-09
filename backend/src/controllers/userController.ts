import { Request, Response } from 'express';
import User from '../models/User';

// @desc    الحصول على جميع المستخدمين (للأدمن)
// @route   GET /api/users
// @access  Private/Admin
export const getAllUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 10, search, role } = req.query;

    // بناء الفلتر
    const filter: any = {};
    
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    if (role) {
      filter.role = role;
    }

    // حساب الـ Pagination
    const skip = (Number(page) - 1) * Number(limit);

    // جلب المستخدمين
    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip(skip);

    // العدد الكلي
    const total = await User.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: {
        users,
        pagination: {
          total,
          page: Number(page),
          pages: Math.ceil(total / Number(limit)),
          limit: Number(limit)
        }
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب المستخدمين',
      error: error.message
    });
  }
};

// @desc    الحصول على مستخدم واحد (للأدمن)
// @route   GET /api/users/:id
// @access  Private/Admin
export const getUserById = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'المستخدم غير موجود'
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: { user }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب بيانات المستخدم',
      error: error.message
    });
  }
};

// @desc    تحديث بيانات المستخدم (للمستخدم نفسه)
// @route   PUT /api/users/profile
// @access  Private
export const updateProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!(req as any).user) {
      res.status(401).json({
        success: false,
        message: 'غير مصرح لك بالوصول'
      });
      return;
    }

    const { name, grade, dateOfBirth, avatar } = req.body;

    // تحديث البيانات المسموحة فقط
    const user = await User.findById((req as any).user._id);

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'المستخدم غير موجود'
      });
      return;
    }

    if (name) user.name = name;
    if (grade) user.grade = grade;
    if (dateOfBirth) user.dateOfBirth = dateOfBirth;
    if (avatar) user.avatar = avatar;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'تم تحديث البيانات بنجاح',
      data: {
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          points: user.points,
          grade: user.grade,
          dateOfBirth: user.dateOfBirth,
          avatar: user.avatar
        }
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'خطأ في تحديث البيانات',
      error: error.message
    });
  }
};

// @desc    تحديث بيانات مستخدم (للأدمن)
// @route   PUT /api/users/:id
// @access  Private/Admin
export const updateUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, role, grade, isActive, points } = req.body;

    const user = await User.findById(req.params.id);

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'المستخدم غير موجود'
      });
      return;
    }

    // الأدمن يقدر يعدل أي حاجة
    if (name !== undefined) user.name = name;
    if (email !== undefined) user.email = email;
    if (role !== undefined) user.role = role;
    if (grade !== undefined) user.grade = grade;
    if (isActive !== undefined) user.isActive = isActive;
    if (points !== undefined) user.points = points;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'تم تحديث بيانات المستخدم بنجاح',
      data: { user }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'خطأ في تحديث البيانات',
      error: error.message
    });
  }
};

// @desc    حذف مستخدم (للأدمن)
// @route   DELETE /api/users/:id
// @access  Private/Admin
export const deleteUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'المستخدم غير موجود'
      });
      return;
    }

    // منع حذف الأدمن نفسه
    if ((req as any).user && user._id.toString() === (req as any).user._id.toString()) {
      res.status(400).json({
        success: false,
        message: 'لا يمكنك حذف حسابك الخاص'
      });
      return;
    }

    await user.deleteOne();

    res.status(200).json({
      success: true,
      message: 'تم حذف المستخدم بنجاح'
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'خطأ في حذف المستخدم',
      error: error.message
    });
  }
};

// @desc    الحصول على نقاط المستخدم
// @route   GET /api/users/:id/points
// @access  Private
export const getUserPoints = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.params.id;

    // التحقق: المستخدم يشوف نقاطه بس أو الأدمن
    if ((req as any).user && (req as any).user._id.toString() !== userId && (req as any).user.role !== 'admin') {
      res.status(403).json({
        success: false,
        message: 'غير مصرح لك بالوصول لهذه البيانات'
      });
      return;
    }

    const user = await User.findById(userId).select('name email points');

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'المستخدم غير موجود'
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
          points: user.points
        }
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب النقاط',
      error: error.message
    });
  }
};

// @desc    لوحة المتصدرين (Leaderboard)
// @route   GET /api/users/leaderboard
// @access  Public
export const getLeaderboard = async (req: Request, res: Response): Promise<void> => {
  try {
    const { limit = 10 } = req.query;

    const topUsers = await User.find({ role: 'student', isActive: true })
      .select('name points avatar grade')
      .sort({ points: -1 })
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      data: {
        leaderboard: topUsers.map((user, index) => ({
          rank: index + 1,
          _id: user._id,
          name: user.name,
          points: user.points,
          avatar: user.avatar,
          grade: user.grade
        }))
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب لوحة المتصدرين',
      error: error.message
    });
  }
};
// @desc    إنشاء مستخدم جديد (للأدمن)
// @route   POST /api/users
// @access  Private/Admin
export const createUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, role, grade } = req.body;

    // التحقق من البيانات
    if (!name || !email || !password || !role) {
      res.status(400).json({
        success: false,
        message: 'يرجى إدخال جميع الحقول المطلوبة'
      });
      return;
    }

    // التحقق من أن المستخدم الحالي هو admin
    if ((req as any).user.role !== 'admin') {
      res.status(403).json({
        success: false,
        message: 'غير مصرح لك بإضافة مستخدمين'
      });
      return;
    }

    // التحقق من وجود المستخدم مسبقاً
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      res.status(400).json({
        success: false,
        message: 'البريد الإلكتروني مستخدم بالفعل'
      });
      return;
    }

    // إنشاء المستخدم الجديد
    const user = await User.create({
      name,
      email,
      password, // سيتم تشفيرها في الـ Model
      role,
      grade: role === 'student' ? grade : undefined,
      isActive: true
    });

    res.status(201).json({
      success: true,
      message: 'تم إنشاء المستخدم بنجاح',
      data: {
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          isActive: user.isActive
        }
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'خطأ في إنشاء المستخدم',
      error: error.message
    });
  }
};


// @desc    تغيير كلمة المرور
// @route   PUT /api/auth/change-password
// @access  Private
export const changePassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { currentPassword, newPassword } = req.body;

    // 1. التحقق من البيانات المطلوبة
    if (!currentPassword || !newPassword) {
      res.status(400).json({
        success: false,
        message: "يرجى إدخال كلمة المرور الحالية والجديدة",
      });
      return;
    }

    // 2. التحقق من طول كلمة المرور الجديدة
    if (newPassword.length < 6) {
      res.status(400).json({
        success: false,
        message: "كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل",
      });
      return;
    }

    // 3. التحقق من وجود المستخدم
    if (!(req as any).user) {
      res.status(401).json({
        success: false,
        message: "غير مصرح لك بالوصول",
      });
      return;
    }

    // 4. البحث عن المستخدم مع الباسورد
    const user = await User.findById((req as any).user._id).select("+password");

    if (!user) {
      res.status(404).json({
        success: false,
        message: "المستخدم غير موجود",
      });
      return;
    }

    // 5. التحقق من كلمة المرور الحالية
    const isPasswordCorrect = await user.comparePassword(currentPassword);

    if (!isPasswordCorrect) {
      res.status(401).json({
        success: false,
        message: "كلمة المرور الحالية غير صحيحة",
      });
      return;
    }

    // 6. تحديث كلمة المرور
    user.password = newPassword;
    await user.save(); // الـ pre-save hook هيشفر الباسورد تلقائياً

    // 7. الرد بنجاح
    res.status(200).json({
      success: true,
      message: "تم تحديث كلمة المرور بنجاح",
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "خطأ في تحديث كلمة المرور",
      error: error.message,
    });
  }
};
