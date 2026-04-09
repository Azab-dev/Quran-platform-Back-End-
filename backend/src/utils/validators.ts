import { body } from 'express-validator';

export const registerValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('الاسم مطلوب')
    .isLength({ min: 3 })
    .withMessage('الاسم يجب أن يكون 3 أحرف على الأقل'),

  body('email')
    .trim()
    .notEmpty()
    .withMessage('البريد الإلكتروني مطلوب')
    .isEmail()
    .withMessage('البريد الإلكتروني غير صحيح')
    .normalizeEmail(),

  body('password')
    .notEmpty()
    .withMessage('كلمة المرور مطلوبة')
    .isLength({ min: 6 })
    .withMessage('كلمة المرور يجب أن تكون 6 أحرف على الأقل'),

  body('grade')
    .optional()
    .trim()
];

export const loginValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('البريد الإلكتروني مطلوب')
    .isEmail()
    .withMessage('البريد الإلكتروني غير صحيح'),

  body('password')
    .notEmpty()
    .withMessage('كلمة المرور مطلوبة')
];

export const createProductValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('اسم المنتج مطلوب')
    .isLength({ min: 3 })
    .withMessage('اسم المنتج يجب أن يكون 3 أحرف على الأقل'),

  body('description')
    .trim()
    .notEmpty()
    .withMessage('وصف المنتج مطلوب')
    .isLength({ min: 10 })
    .withMessage('وصف المنتج يجب أن يكون 10 أحرف على الأقل'),

  body('price')
    .notEmpty()
    .withMessage('سعر المنتج مطلوب')
    .isInt({ min: 1 })
    .withMessage('السعر يجب أن يكون رقم صحيح أكبر من صفر'),

  body('category')
    .trim()
    .notEmpty()
    .withMessage('فئة المنتج مطلوبة'),

  body('stock')
    .notEmpty()
    .withMessage('الكمية المتاحة مطلوبة')
    .isInt({ min: 0 })
    .withMessage('الكمية يجب أن تكون رقم صحيح غير سالب'),

  body('image')
    .optional()
    .trim()
    .isURL()
    .withMessage('رابط الصورة غير صحيح')
];

export const updateProductValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 3 })
    .withMessage('اسم المنتج يجب أن يكون 3 أحرف على الأقل'),

  body('description')
    .optional()
    .trim()
    .isLength({ min: 10 })
    .withMessage('وصف المنتج يجب أن يكون 10 أحرف على الأقل'),

  body('price')
    .optional()
    .isInt({ min: 1 })
    .withMessage('السعر يجب أن يكون رقم صحيح أكبر من صفر'),

  body('category')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('فئة المنتج لا يمكن أن تكون فارغة'),

  body('stock')
    .optional()
    .isInt({ min: 0 })
    .withMessage('الكمية يجب أن تكون رقم صحيح غير سالب'),

  body('image')
    .optional()
    .trim()
    .isURL()
    .withMessage('رابط الصورة غير صحيح'),

  body('isAvailable')
    .optional()
    .isBoolean()
    .withMessage('isAvailable يجب أن يكون true أو false'),

  body('inAuction')
    .optional()
    .isBoolean()
    .withMessage('inAuction يجب أن يكون true أو false')
];

export const updateStockValidation = [
  body('quantity')
    .notEmpty()
    .withMessage('الكمية مطلوبة')
    .isInt({ min: 1 })
    .withMessage('الكمية يجب أن تكون رقم صحيح أكبر من صفر'),

  body('operation')
    .notEmpty()
    .withMessage('العملية مطلوبة')
    .isIn(['add', 'subtract', 'set'])
    .withMessage('العملية يجب أن تكون add أو subtract أو set')
];