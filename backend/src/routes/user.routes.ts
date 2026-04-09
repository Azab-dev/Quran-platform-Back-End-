import { Router } from 'express';
import {
  getAllUsers,
  getUserById,
  updateProfile,
  updateUser,
  deleteUser,
  getUserPoints,
  getLeaderboard,
  createUser,
} from '../controllers/userController';
import { protect } from '../middleware/auth.middleware';
import { isAdmin } from '../middleware/admin.middleware';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: إدارة المستخدمين
 */

/**
 * @swagger
 * /api/users/leaderboard:
 *   get:
 *     summary: لوحة المتصدرين
 *     tags: [Users]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: عدد المتصدرين
 *     responses:
 *       200:
 *         description: تم جلب لوحة المتصدرين بنجاح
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
 *                     leaderboard:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           rank:
 *                             type: integer
 *                           _id:
 *                             type: string
 *                           name:
 *                             type: string
 *                           points:
 *                             type: integer
 *                           avatar:
 *                             type: string
 *                           grade:
 *                             type: string
 */
router.get('/leaderboard', getLeaderboard);

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: الحصول على جميع المستخدمين
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: البحث في الاسم أو البريد
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [student, teacher, admin]
 *     responses:
 *       200:
 *         description: تم جلب المستخدمين بنجاح
 *       401:
 *         description: غير مصرح
 *       403:
 *         description: يجب أن تكون أدمن
 */
router.get('/', protect, isAdmin, getAllUsers);

/**
 * @swagger
 * /api/users/profile:
 *   put:
 *     summary: تحديث البروفايل (المستخدم نفسه)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               grade:
 *                 type: string
 *               dateOfBirth:
 *                 type: string
 *                 format: date
 *               avatar:
 *                 type: string
 *     responses:
 *       200:
 *         description: تم تحديث البيانات بنجاح
 *       401:
 *         description: غير مصرح
 */
router.put('/profile', protect, updateProfile);

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     summary: الحصول على مستخدم واحد
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: تم جلب المستخدم بنجاح
 *       404:
 *         description: المستخدم غير موجود
 */
router.get('/:id', protect, isAdmin, getUserById);

/**
 * @swagger
 * /api/users/{id}/points:
 *   get:
 *     summary: الحصول على نقاط المستخدم
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: تم جلب النقاط بنجاح
 *       403:
 *         description: غير مصرح لك بالوصول لهذه البيانات
 *       404:
 *         description: المستخدم غير موجود
 */
router.get('/:id/points', protect, getUserPoints);

/**
 * @swagger
 * /api/users/{id}:
 *   put:
 *     summary: تحديث مستخدم (للأدمن)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               role:
 *                 type: string
 *                 enum: [student, teacher, admin]
 *               grade:
 *                 type: string
 *               isActive:
 *                 type: boolean
 *               points:
 *                 type: integer
 *     responses:
 *       200:
 *         description: تم تحديث المستخدم بنجاح
 *       404:
 *         description: المستخدم غير موجود
 */
router.put('/:id', protect, isAdmin, updateUser);

/**
 * @swagger
 * /api/users/{id}:
 *   delete:
 *     summary: حذف مستخدم
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: تم حذف المستخدم بنجاح
 *       400:
 *         description: لا يمكنك حذف حسابك الخاص
 *       404:
 *         description: المستخدم غير موجود
 */
router.delete('/:id', protect, isAdmin, deleteUser);

// إضافة مستخدم جديد (للأدمن فقط)
router.post('/', protect, isAdmin, createUser);





export default router;