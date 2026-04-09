import { Request, Response, NextFunction } from 'express';
import { validationResult, ValidationChain } from 'express-validator';

// Middleware لمعالجة نتائج الـ Validation
export const validate = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map((error: any) => ({
      field: error.path || error.param,
      message: error.msg
    }));

    res.status(400).json({
      success: false,
      message: 'بيانات غير صحيحة',
      errors: errorMessages
    });
    return;
  }

  next();
};

// Helper function لتشغيل الـ Validations
export const runValidations = (validations: ValidationChain[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    // تشغيل كل الـ Validations
    for (let validation of validations) {
      const result = await validation.run(req);
    }
    
    // فحص النتائج
    validate(req, res, next);
  };
};