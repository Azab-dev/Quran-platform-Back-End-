import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/customErrors';

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // تعيين قيم افتراضية
  err.statusCode = err.statusCode || 500;
  err.errorCode = err.errorCode || 'INTERNAL_SERVER_ERROR';

  // في Development: أرسل كل التفاصيل
  if (process.env.NODE_ENV === 'development') {
    res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.errorCode,
        message: err.message,
        statusCode: err.statusCode,
        stack: err.stack,
        details: err.errors || undefined
      }
    });
    return;
  }

  // في Production: أرسل معلومات محدودة
  
  // أخطاء تشغيلية (Operational Errors)
  if (err.isOperational) {
    res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.errorCode,
        message: err.message,
        details: err.errors || undefined
      }
    });
    return;
  }

  // أخطاء برمجية (Programming Errors) - لا تكشف التفاصيل
  console.error('💥 خطأ غير متوقع:', err);
  
  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'حدث خطأ في الخادم'
    }
  });
};

export const notFound = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `الصفحة ${req.originalUrl} غير موجودة`
    }
  });
};