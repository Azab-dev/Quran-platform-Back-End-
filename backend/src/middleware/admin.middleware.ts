import { Request, Response, NextFunction } from 'express';

export const isAdmin = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // 1. تأكد إن المستخدم موجود (من protect middleware)
  if (!(req as any).user) {
    res.status(401).json({
      success: false,
      message: 'غير مصرح لك بالوصول. يرجى تسجيل الدخول'
    });
    return;
  }

  // 2. تأكد إن المستخدم أدمن
  if ((req as any).user.role !== 'admin') {
    res.status(403).json({
      success: false,
      message: 'هذه الصفحة مخصصة للمسؤولين فقط'
    });
    return;
  }

  // 3. المستخدم أدمن ✅
  next();
};