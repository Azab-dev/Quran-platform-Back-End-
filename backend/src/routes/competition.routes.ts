import { Router } from 'express';
import {
  createCompetition,
  getAllCompetitions,
  getCompetitionById,
  joinCompetition,
  recordScore,
  finalizeCompetition
} from '../controllers/competitionController';
import { protect } from '../middleware/auth.middleware';
import { isAdmin } from '../middleware/admin.middleware';
import { runValidations } from '../middleware/validation.middleware';
import { body } from 'express-validator';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Competitions
 *   description: المسابقات
 */

const createCompetitionValidation = [
  body('title')
    .notEmpty()
    .withMessage('عنوان المسابقة مطلوب')
    .trim()
    .isLength({ min: 5 })
    .withMessage('العنوان يجب أن يكون 5 أحرف على الأقل'),
  
  body('description')
    .notEmpty()
    .withMessage('وصف المسابقة مطلوب')
    .trim(),
  
  body('type')
    .notEmpty()
    .withMessage('نوع المسابقة مطلوب')
    .isIn(['memorization', 'recitation', 'tajweed', 'other'])
    .withMessage('نوع المسابقة غير صحيح'),
  
  body('pointsReward.first')
    .notEmpty()
    .withMessage('نقاط المركز الأول مطلوبة')
    .isInt({ min: 0 })
    .withMessage('النقاط يجب أن تكون رقم صحيح'),
  
  body('pointsReward.second')
    .notEmpty()
    .withMessage('نقاط المركز الثاني مطلوبة')
    .isInt({ min: 0 })
    .withMessage('النقاط يجب أن تكون رقم صحيح'),
  
  body('pointsReward.third')
    .notEmpty()
    .withMessage('نقاط المركز الثالث مطلوبة')
    .isInt({ min: 0 })
    .withMessage('النقاط يجب أن تكون رقم صحيح'),
  
  body('startDate')
    .notEmpty()
    .withMessage('تاريخ البداية مطلوب')
    .isISO8601()
    .withMessage('تاريخ البداية غير صحيح'),
  
  body('endDate')
    .notEmpty()
    .withMessage('تاريخ النهاية مطلوب')
    .isISO8601()
    .withMessage('تاريخ النهاية غير صحيح')
];

const scoreValidation = [
  body('userId')
    .notEmpty()
    .withMessage('معرف المستخدم مطلوب')
    .isMongoId()
    .withMessage('معرف المستخدم غير صحيح'),
  
  body('score')
    .notEmpty()
    .withMessage('الدرجة مطلوبة')
    .isInt({ min: 0, max: 100 })
    .withMessage('الدرجة يجب أن تكون بين 0 و 100')
];

/**
 * @swagger
 * /api/competitions:
 *   get:
 *     summary: الحصول على جميع المسابقات
 *     tags: [Competitions]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [upcoming, registration_open, ongoing, completed]
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [memorization, recitation, tajweed, other]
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
 *         description: تم جلب المسابقات بنجاح
 */
router.get('/', getAllCompetitions);

/**
 * @swagger
 * /api/competitions:
 *   post:
 *     summary: إنشاء مسابقة جديدة
 *     tags: [Competitions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *               - type
 *               - pointsReward
 *               - startDate
 *               - endDate
 *             properties:
 *               title:
 *                 type: string
 *                 example: مسابقة حفظ جزء عم
 *               description:
 *                 type: string
 *                 example: مسابقة لحفظ جزء عم كاملاً
 *               type:
 *                 type: string
 *                 enum: [memorization, recitation, tajweed, other]
 *                 example: memorization
 *               pointsReward:
 *                 type: object
 *                 properties:
 *                   first:
 *                     type: integer
 *                     example: 100
 *                   second:
 *                     type: integer
 *                     example: 70
 *                   third:
 *                     type: integer
 *                     example: 50
 *                   participation:
 *                     type: integer
 *                     example: 20
 *               maxParticipants:
 *                 type: integer
 *                 example: 30
 *               startDate:
 *                 type: string
 *                 format: date-time
 *               endDate:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       201:
 *         description: تم إنشاء المسابقة بنجاح
 *       401:
 *         description: غير مصرح
 */
router.post('/', protect, isAdmin, runValidations(createCompetitionValidation), createCompetition);

/**
 * @swagger
 * /api/competitions/{id}:
 *   get:
 *     summary: الحصول على مسابقة واحدة
 *     tags: [Competitions]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: تم جلب المسابقة بنجاح
 *       404:
 *         description: المسابقة غير موجودة
 */
router.get('/:id', getCompetitionById);

/**
 * @swagger
 * /api/competitions/{id}/join:
 *   post:
 *     summary: الاشتراك في مسابقة
 *     tags: [Competitions]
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
 *         description: تم الاشتراك في المسابقة بنجاح
 *       400:
 *         description: خطأ (التسجيل غير متاح، المسابقة ممتلئة، مشترك بالفعل)
 *       404:
 *         description: المسابقة غير موجودة
 */
router.post('/:id/join', protect, joinCompetition);

/**
 * @swagger
 * /api/competitions/{id}/score:
 *   put:
 *     summary: تسجيل نتيجة مشارك
 *     tags: [Competitions]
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
 *             required:
 *               - userId
 *               - score
 *             properties:
 *               userId:
 *                 type: string
 *                 example: 507f1f77bcf86cd799439011
 *               score:
 *                 type: integer
 *                 minimum: 0
 *                 maximum: 100
 *                 example: 95
 *     responses:
 *       200:
 *         description: تم تسجيل النتيجة بنجاح
 *       404:
 *         description: المسابقة أو المستخدم غير موجود
 */
router.put('/:id/score', protect, isAdmin, runValidations(scoreValidation), recordScore);

/**
 * @swagger
 * /api/competitions/{id}/finalize:
 *   post:
 *     summary: إنهاء مسابقة وتوزيع الجوائز
 *     tags: [Competitions]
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
 *         description: تم إنهاء المسابقة وتوزيع الجوائز بنجاح
 *       400:
 *         description: المسابقة منتهية بالفعل
 *       404:
 *         description: المسابقة غير موجودة
 */
router.post('/:id/finalize', protect, isAdmin, finalizeCompetition);

export default router;