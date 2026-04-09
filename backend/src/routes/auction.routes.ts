import { Router } from 'express';
import {
  createAuction,
  getAllAuctions,
  getAuctionById,
  placeBid,
  endAuction
} from '../controllers/auctionController';
import { protect } from '../middleware/auth.middleware';
import { isAdmin } from '../middleware/admin.middleware';
import { runValidations } from '../middleware/validation.middleware';
import { body } from 'express-validator';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Auctions
 *   description: المزادات
 */

const createAuctionValidation = [
  body('productId')
    .notEmpty()
    .withMessage('معرف المنتج مطلوب')
    .isMongoId()
    .withMessage('معرف المنتج غير صحيح'),
  
  body('startingPrice')
    .notEmpty()
    .withMessage('سعر البداية مطلوب')
    .isInt({ min: 1 })
    .withMessage('السعر يجب أن يكون رقم صحيح أكبر من صفر'),
  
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

const bidValidation = [
  body('amount')
    .notEmpty()
    .withMessage('قيمة العرض مطلوبة')
    .isInt({ min: 1 })
    .withMessage('العرض يجب أن يكون رقم صحيح أكبر من صفر')
];

/**
 * @swagger
 * /api/auctions:
 *   get:
 *     summary: الحصول على جميع المزادات
 *     tags: [Auctions]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [upcoming, active, ended]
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
 *         description: تم جلب المزادات بنجاح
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
 *                     auctions:
 *                       type: array
 *                     pagination:
 *                       type: object
 */
router.get('/', getAllAuctions);

/**
 * @swagger
 * /api/auctions:
 *   post:
 *     summary: إنشاء مزاد جديد
 *     tags: [Auctions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *               - startingPrice
 *               - startDate
 *               - endDate
 *             properties:
 *               productId:
 *                 type: string
 *                 example: 507f1f77bcf86cd799439011
 *               startingPrice:
 *                 type: integer
 *                 example: 100
 *               startDate:
 *                 type: string
 *                 format: date-time
 *                 example: 2024-12-25T10:00:00Z
 *               endDate:
 *                 type: string
 *                 format: date-time
 *                 example: 2024-12-30T22:00:00Z
 *     responses:
 *       201:
 *         description: تم إنشاء المزاد بنجاح
 *       400:
 *         description: المنتج موجود بالفعل في مزاد
 *       404:
 *         description: المنتج غير موجود
 */
router.post('/', protect, isAdmin, runValidations(createAuctionValidation), createAuction);

/**
 * @swagger
 * /api/auctions/{id}:
 *   get:
 *     summary: الحصول على مزاد واحد
 *     tags: [Auctions]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: تم جلب المزاد بنجاح
 *       404:
 *         description: المزاد غير موجود
 */
router.get('/:id', getAuctionById);

/**
 * @swagger
 * /api/auctions/{id}/bid:
 *   post:
 *     summary: تقديم عرض على مزاد
 *     tags: [Auctions]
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
 *               - amount
 *             properties:
 *               amount:
 *                 type: integer
 *                 example: 150
 *     responses:
 *       200:
 *         description: تم تقديم العرض بنجاح
 *       400:
 *         description: خطأ (المزاد غير نشط، رصيد غير كافي، العرض أقل من السعر الحالي)
 *       404:
 *         description: المزاد غير موجود
 */
router.post('/:id/bid', protect, runValidations(bidValidation), placeBid);

/**
 * @swagger
 * /api/auctions/{id}/end:
 *   post:
 *     summary: إنهاء مزاد
 *     tags: [Auctions]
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
 *         description: تم إنهاء المزاد بنجاح
 *       400:
 *         description: المزاد منتهي بالفعل
 *       404:
 *         description: المزاد غير موجود
 */
router.post('/:id/end', protect, isAdmin, endAuction);

export default router;