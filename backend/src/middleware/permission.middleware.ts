import { Request, Response, NextFunction } from 'express';
import { ForbiddenError } from '../utils/customErrors';
import { hasPermission } from '../config/permissions';

/**
 * التحقق من صلاحية واحدة
 */
export const requirePermission = (permission: string) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!(req as any).user) {
      throw new ForbiddenError('غير مصرح لك بالوصول');
    }

    if (!hasPermission((req as any).user.role, permission)) {
      throw new ForbiddenError('ليس لديك صلاحية لتنفيذ هذا الإجراء');
    }

    next();
  };
};

/**
 * التحقق من أي صلاحية من قائمة
 */
export const requireAnyPermission = (permissions: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!(req as any).user) {
      throw new ForbiddenError('غير مصرح لك بالوصول');
    }

    const hasAny = permissions.some(permission => 
      hasPermission((req as any).user!.role, permission)
    );

    if (!hasAny) {
      throw new ForbiddenError('ليس لديك صلاحية لتنفيذ هذا الإجراء');
    }

    next();
  };
};

/**
 * التحقق من كل الصلاحيات
 */
export const requireAllPermissions = (permissions: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!(req as any).user) {
      throw new ForbiddenError('غير مصرح لك بالوصول');
    }

    const hasAll = permissions.every(permission => 
      hasPermission((req as any).user!.role, permission)
    );

    if (!hasAll) {
      throw new ForbiddenError('ليس لديك صلاحية لتنفيذ هذا الإجراء');
    }

    next();
  };
};

/**
 * التحقق من الـ Role مباشرة
 */
export const requireRole = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!(req as any).user) {
      throw new ForbiddenError('غير مصرح لك بالوصول');
    }

    if (!roles.includes((req as any).user.role)) {
      throw new ForbiddenError(`هذه الصفحة مخصصة لـ ${roles.join(' أو ')} فقط`);
    }

    next();
  };
};