import { Router } from 'express';
import {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
  updateStock
} from '../controllers/productController';
import { protect } from '../middleware/auth.middleware';
import { isAdmin } from '../middleware/admin.middleware';
import { runValidations } from '../middleware/validation.middleware';
import {
  createProductValidation,
  updateProductValidation,
  updateStockValidation
} from '../utils/validators';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Products
 *   description: إدارة المنتجات
 */

/**
 * @swagger
 * /api/products/categories:
 *   get:
 *     summary: الحصول على الفئات المتاحة
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: تم جلب الفئات بنجاح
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
 *                     categories:
 *                       type: array
 *                       items:
 *                         type: string
 */
router.get('/categories', getCategories);

/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: الحصول على جميع المنتجات
 *     tags: [Products]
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
 *           default: 12
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: البحث في الاسم أو الوصف
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *       - in: query
 *         name: minPrice
 *         schema:
 *           type: integer
 *       - in: query
 *         name: maxPrice
 *         schema:
 *           type: integer
 *       - in: query
 *         name: inAuction
 *         schema:
 *           type: boolean
 *     responses:
 *       200:
 *         description: تم جلب المنتجات بنجاح
 */
router.get('/', getAllProducts);

/**
 * @swagger
 * /api/products:
 *   post:
 *     summary: إنشاء منتج جديد
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - price
 *               - stock
 *             properties:
 *               name:
 *                 type: string
 *                 example: مصحف
 *               description:
 *                 type: string
 *                 example: مصحف بحجم متوسط
 *               image:
 *                 type: string
 *                 example: https://example.com/quran.jpg
 *               price:
 *                 type: integer
 *                 example: 50
 *               category:
 *                 type: string
 *                 example: كتب
 *               stock:
 *                 type: integer
 *                 example: 20
 *     responses:
 *       201:
 *         description: تم إنشاء المنتج بنجاح
 *       401:
 *         description: غير مصرح
 *       403:
 *         description: يجب أن تكون أدمن
 */
router.post(
  '/',
  protect,
  isAdmin,
  runValidations(createProductValidation),
  createProduct
);

/**
 * @swagger
 * /api/products/{id}:
 *   get:
 *     summary: الحصول على منتج واحد
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: تم جلب المنتج بنجاح
 *       404:
 *         description: المنتج غير موجود
 */
router.get('/:id', getProductById);

/**
 * @swagger
 * /api/products/{id}:
 *   put:
 *     summary: تحديث منتج
 *     tags: [Products]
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
 *               description:
 *                 type: string
 *               image:
 *                 type: string
 *               price:
 *                 type: integer
 *               category:
 *                 type: string
 *               stock:
 *                 type: integer
 *               isAvailable:
 *                 type: boolean
 *               inAuction:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: تم تحديث المنتج بنجاح
 *       404:
 *         description: المنتج غير موجود
 */
router.put(
  '/:id',
  protect,
  isAdmin,
  runValidations(updateProductValidation),
  updateProduct
);

/**
 * @swagger
 * /api/products/{id}/stock:
 *   patch:
 *     summary: تحديث المخزون
 *     tags: [Products]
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
 *               - quantity
 *               - operation
 *             properties:
 *               quantity:
 *                 type: integer
 *                 example: 10
 *               operation:
 *                 type: string
 *                 enum: [add, subtract, set]
 *                 example: add
 *     responses:
 *       200:
 *         description: تم تحديث المخزون بنجاح
 *       400:
 *         description: العملية غير صحيحة
 *       404:
 *         description: المنتج غير موجود
 */
router.patch(
  '/:id/stock',
  protect,
  isAdmin,
  runValidations(updateStockValidation),
  updateStock
);

/**
 * @swagger
 * /api/products/{id}:
 *   delete:
 *     summary: حذف منتج
 *     tags: [Products]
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
 *         description: تم حذف المنتج بنجاح
 *       400:
 *         description: لا يمكن حذف منتج موجود في مزاد نشط
 *       404:
 *         description: المنتج غير موجود
 */
router.delete('/:id', protect, isAdmin, deleteProduct);

export default router;