import { Router } from 'express';
import {
  register,
  login,
  getMe,
  logout
} from '../controllers/authController';
import { protect } from '../middleware/auth.middleware';
import { runValidations } from '../middleware/validation.middleware';
import { registerValidation, loginValidation } from '../utils/validators';
import { changePassword } from '../controllers/userController';

const router = Router();

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: تسجيل مستخدم جديد
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 example: محمد أحمد
 *               email:
 *                 type: string
 *                 example: mohamed@test.com
 *               password:
 *                 type: string
 *                 example: "123456"
 *               grade:
 *                 type: string
 *                 example: الصف الثالث الإعدادي
 *     responses:
 *       201:
 *         description: تم التسجيل بنجاح
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       $ref: '#/components/schemas/User'
 *                     token:
 *                       type: string
 *       400:
 *         description: بيانات غير صحيحة
 */
router.post('/register', runValidations(registerValidation), register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: تسجيل الدخول
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: mohamed@test.com
 *               password:
 *                 type: string
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: تم تسجيل الدخول بنجاح
 *       401:
 *         description: بيانات الدخول غير صحيحة
 */
router.post('/login', runValidations(loginValidation), login);

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: الحصول على بيانات المستخدم الحالي
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: نجح
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       $ref: '#/components/schemas/User'
 *       401:
 *         description: غير مصرح
 */
router.get('/me', protect, getMe);

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     summary: تسجيل الخروج
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: تم تسجيل الخروج بنجاح
 */
router.post('/logout', protect, logout);


router.put('/change-password', protect, changePassword);

export default router;