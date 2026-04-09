import { Router } from 'express';
import {
  purchaseProduct,
  getPurchaseHistory,
  getStoreStats,
  refundPurchase
} from '../controllers/storeController';
import { protect } from '../middleware/auth.middleware';
import { isAdmin } from '../middleware/admin.middleware';
import { runValidations } from '../middleware/validation.middleware';
import { body } from 'express-validator';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Store
 *   description: عمليات المتجر
 */

// Validators
const purchaseValidation = [
  body('productId')
    .notEmpty()
    .withMessage('معرف المنتج مطلوب')
    .isMongoId()
    .withMessage('معرف المنتج غير صحيح'),
  
  body('quantity')
    .optional()
    .isInt({ min: 1 })
    .withMessage('الكمية يجب أن تكون رقم صحيح أكبر من صفر')
];

/**
 * @swagger
 * /api/store/purchase:
 *   post:
 *     summary: شراء منتج
 *     tags: [Store]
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
 *             properties:
 *               productId:
 *                 type: string
 *                 example: 507f1f77bcf86cd799439011
 *               quantity:
 *                 type: integer
 *                 default: 1
 *                 example: 2
 *     responses:
 *       200:
 *         description: تم الشراء بنجاح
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
 *                     transaction:
 *                       type: object
 *       400:
 *         description: خطأ في البيانات (المنتج غير متاح، رصيد غير كافي، إلخ)
 *       404:
 *         description: المنتج غير موجود
 */
router.post('/purchase', protect, runValidations(purchaseValidation), purchaseProduct);

/**
 * @swagger
 * /api/store/history:
 *   get:
 *     summary: سجل المشتريات
 *     tags: [Store]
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
 *         description: تم جلب سجل المشتريات بنجاح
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
router.get('/history', protect, getPurchaseHistory);

/**
 * @swagger
 * /api/store/stats:
 *   get:
 *     summary: إحصائيات المتجر
 *     tags: [Store]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: تم جلب الإحصائيات بنجاح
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
 *                     overview:
 *                       type: object
 *                       properties:
 *                         totalPoints:
 *                           type: integer
 *                         totalTransactions:
 *                           type: integer
 *                     topProducts:
 *                       type: array
 *                     topBuyers:
 *                       type: array
 *       401:
 *         description: غير مصرح
 *       403:
 *         description: يجب أن تكون أدمن
 */
router.get('/stats', protect, isAdmin, getStoreStats);

/**
 * @swagger
 * /api/store/refund/{transactionId}:
 *   post:
 *     summary: استرجاع عملية شراء
 *     tags: [Store]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: transactionId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reason:
 *                 type: string
 *                 example: طلب من المستخدم
 *     responses:
 *       200:
 *         description: تم استرجاع المبلغ بنجاح
 *       400:
 *         description: لا يمكن استرجاع هذه المعاملة
 *       404:
 *         description: المعاملة غير موجودة
 */
router.post('/refund/:transactionId', protect, isAdmin, refundPurchase);

export default router;