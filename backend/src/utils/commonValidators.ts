import { body, param, query } from "express-validator";

/**
 * MongoDB ObjectId Validator
 */
export const mongoIdValidator = (field: string, message?: string) => {
  return param(field)
    .notEmpty()
    .withMessage(message || `${field} مطلوب`)
    .isMongoId()
    .withMessage(message || `${field} غير صحيح`);
};

/**
 * Points Validator
 */
export const pointsValidator = (field: string = "points") => {
  return body(field)
    .notEmpty()
    .withMessage("عدد النقاط مطلوب")
    .isInt({ min: 1 })
    .withMessage("النقاط يجب أن تكون رقم صحيح أكبر من صفر");
};

/**
 * Date Validator (يجب أن يكون في المستقبل)
 */
export const futureDateValidator = (field: string) => {
  return body(field)
    .notEmpty()
    .withMessage(`${field} مطلوب`)
    .isISO8601()
    .withMessage(`${field} غير صحيح`)
    .custom((value) => {
      if (new Date(value) <= new Date()) {
        throw new Error(`${field} يجب أن يكون في المستقبل`);
      }
      return true;
    });
};

/**
 * Price Range Validator
 */
export const priceRangeValidator = () => {
  return [
    query("minPrice")
      .optional()
      .isInt({ min: 0 })
      .withMessage("الحد الأدنى للسعر يجب أن يكون رقم صحيح"),

    query("maxPrice")
      .optional()
      .isInt({ min: 0 })
      .withMessage("الحد الأقصى للسعر يجب أن يكون رقم صحيح")
      .custom((value, { req }) => {
        const minPrice = req.query?.minPrice;

        if (minPrice && Number(value) < Number(minPrice)) {
          throw new Error("الحد الأقصى يجب أن يكون أكبر من الحد الأدنى");
        }

        return true;
      }),
  ];
};

/**
 * Pagination Validator
 */
export const paginationValidator = () => {
  return [
    query("page")
      .optional()
      .isInt({ min: 1 })
      .withMessage("رقم الصفحة يجب أن يكون رقم صحيح أكبر من صفر"),

    query("limit")
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage("عدد العناصر يجب أن يكون بين 1 و 100"),
  ];
};

/**
 * Email Validator
 */
export const emailValidator = (field: string = "email") => {
  return body(field)
    .trim()
    .notEmpty()
    .withMessage("البريد الإلكتروني مطلوب")
    .isEmail()
    .withMessage("البريد الإلكتروني غير صحيح")
    .normalizeEmail();
};

/**
 * Password Validator
 */
export const passwordValidator = (field: string = "password") => {
  return body(field)
    .notEmpty()
    .withMessage("كلمة المرور مطلوبة")
    .isLength({ min: 6 })
    .withMessage("كلمة المرور يجب أن تكون 6 أحرف على الأقل")
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage("كلمة المرور يجب أن تحتوي على حرف كبير وصغير ورقم");
};

/**
 * Strong Password Validator (أقوى)
 */
export const strongPasswordValidator = (field: string = "password") => {
  return body(field)
    .notEmpty()
    .withMessage("كلمة المرور مطلوبة")
    .isLength({ min: 8 })
    .withMessage("كلمة المرور يجب أن تكون 8 أحرف على الأقل")
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/)
    .withMessage(
      "كلمة المرور يجب أن تحتوي على: حرف كبير، حرف صغير، رقم، ورمز خاص"
    );
};
