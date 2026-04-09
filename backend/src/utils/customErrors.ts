// Base Error Class
 
export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;
  errorCode: string;

  constructor(message: string, statusCode: number, errorCode: string) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    this.errorCode = errorCode;

    Error.captureStackTrace(this, this.constructor);
  }
}

// 400 - Bad Request
 
export class BadRequestError extends AppError {
  constructor(message: string = 'طلب غير صحيح', errorCode: string = 'BAD_REQUEST') {
    super(message, 400, errorCode);
  }
}

// 401 - Unauthorized
 
export class UnauthorizedError extends AppError {
  constructor(message: string = 'غير مصرح لك بالوصول', errorCode: string = 'UNAUTHORIZED') {
    super(message, 401, errorCode);
  }
}

// 403 - Forbidden
 
export class ForbiddenError extends AppError {
  constructor(message: string = 'ليس لديك صلاحية الوصول', errorCode: string = 'FORBIDDEN') {
    super(message, 403, errorCode);
  }
}

// 404 - Not Found
 
export class NotFoundError extends AppError {
  constructor(message: string = 'غير موجود', errorCode: string = 'NOT_FOUND') {
    super(message, 404, errorCode);
  }
}

// 409 - Conflict
 
export class ConflictError extends AppError {
  constructor(message: string = 'تعارض في البيانات', errorCode: string = 'CONFLICT') {
    super(message, 409, errorCode);
  }
}

// 422 - Validation Error

export class ValidationError extends AppError {
  errors: any[];

  constructor(message: string = 'بيانات غير صحيحة', errors: any[] = []) {
    super(message, 422, 'VALIDATION_ERROR');
    this.errors = errors;
  }
}