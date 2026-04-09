import { Router } from 'express';
import { awardPoints, deductPoints, getMyPointsHistory, getPointsHistory } from '../controllers/pointsController';
import { protect } from '../middleware/auth.middleware';
import { isAdmin } from '../middleware/admin.middleware';
import { runValidations } from '../middleware/validation.middleware';
import { body } from 'express-validator';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Points
 *   description: إدارة النقاط
 */

const pointsValidation = [
  body('userId')
    .notEmpty()
    .withMessage('معرف المستخدم مطلوب')
    .isMongoId()
    .withMessage('معرف المستخدم غير صحيح'),
  
  body('points')
    .notEmpty()
    .withMessage('عدد النقاط مطلوب')
    .isInt({ min: 1 })
    .withMessage('النقاط يجب أن تكون رقم صحيح أكبر من صفر'),
  
  body('reason')
    .notEmpty()
    .withMessage('السبب مطلوب')
    .trim()
];

/**
 * @swagger
 * /api/points/award:
 *   post:
 *     summary: منح نقاط لمستخدم
 *     tags: [Points]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - points
 *               - reason
 *             properties:
 *               userId:
 *                 type: string
 *                 example: 507f1f77bcf86cd799439011
 *               points:
 *                 type: integer
 *                 example: 50
 *               reason:
 *                 type: string
 *                 example: حفظ جزء عم
 *     responses:
 *       200:
 *         description: تم منح النقاط بنجاح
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
 *       401:
 *         description: غير مصرح
 *       403:
 *         description: يجب أن تكون أدمن
 *       404:
 *         description: المستخدم غير موجود
 */
router.post('/award', protect, isAdmin, runValidations(pointsValidation), awardPoints);

/**
 * @swagger
 * /api/points/deduct:
 *   post:
 *     summary: خصم نقاط من مستخدم
 *     tags: [Points]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - points
 *               - reason
 *             properties:
 *               userId:
 *                 type: string
 *                 example: 507f1f77bcf86cd799439011
 *               points:
 *                 type: integer
 *                 example: 20
 *               reason:
 *                 type: string
 *                 example: عقوبة على التأخير
 *     responses:
 *       200:
 *         description: تم خصم النقاط بنجاح
 *       400:
 *         description: رصيد المستخدم غير كافي
 *       404:
 *         description: المستخدم غير موجود
 */
router.post('/deduct', protect, isAdmin, runValidations(pointsValidation), deductPoints);

/**
 * @swagger
 * /api/points/history/{userId}:
 *   get:
 *     summary: سجل تحركات النقاط لمستخدم
 *     tags: [Points]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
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
 *     responses:
 *       200:
 *         description: تم جلب السجل بنجاح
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
 *                     transactions:
 *                       type: array
 *                     pagination:
 *                       type: object
 */
router.get('/history/:userId', protect, isAdmin, getPointsHistory);


/**
 * @swagger
 * /api/points/my-history:
 *   get:
 *     summary: سجل تحركات النقاط للمستخدم الحالي
 *     tags: [Points]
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
 *     responses:
 *       200:
 *         description: تم جلب السجل بنجاح
 */
router.get('/my-history', protect, getMyPointsHistory);



export default router;