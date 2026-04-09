import { Request, Response } from 'express';
import Product from '../models/Product';

// @desc    الحصول على جميع المنتجات
// @route   GET /api/products
// @access  Public
export const getAllProducts = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 12, search, category, minPrice, maxPrice, inAuction } = req.query;

    // بناء الفلتر
    const filter: any = { isAvailable: true };

    // البحث في الاسم أو الوصف
    if (search) {
      filter.$text = { $search: search as string };
    }

    // فلترة بالفئة
    if (category) {
      filter.category = category;
    }

    // فلترة بالسعر
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    // فلترة المنتجات في المزاد
    if (inAuction !== undefined) {
      filter.inAuction = inAuction === 'true';
    }

    // حساب الـ Pagination
    const skip = (Number(page) - 1) * Number(limit);

    // جلب المنتجات
    const products = await Product.find(filter)
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip(skip);

    // العدد الكلي
    const total = await Product.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: {
        products,
        pagination: {
          total,
          page: Number(page),
          pages: Math.ceil(total / Number(limit)),
          limit: Number(limit)
        }
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب المنتجات',
      error: error.message
    });
  }
};

// @desc    الحصول على منتج واحد
// @route   GET /api/products/:id
// @access  Public
export const getProductById = async (req: Request, res: Response): Promise<void> => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      res.status(404).json({
        success: false,
        message: 'المنتج غير موجود'
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: { product }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب بيانات المنتج',
      error: error.message
    });
  }
};

// @desc    إنشاء منتج جديد
// @route   POST /api/products
// @access  Private/Admin
export const createProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, description,  price, category, stock } = req.body;

    const product = await Product.create({
      name,
      description,
      price,
      category,
      stock,
      isAvailable: true,
      inAuction: false
    });

    res.status(201).json({
      success: true,
      message: 'تم إنشاء المنتج بنجاح',
      data: { product }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'خطأ في إنشاء المنتج',
      error: error.message
    });
  }
};

// @desc    تحديث منتج
// @route   PUT /api/products/:id
// @access  Private/Admin
export const updateProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, description, image, price, category, stock, isAvailable, inAuction } = req.body;

    const product = await Product.findById(req.params.id);

    if (!product) {
      res.status(404).json({
        success: false,
        message: 'المنتج غير موجود'
      });
      return;
    }

    // تحديث الحقول
    if (name !== undefined) product.name = name;
    if (description !== undefined) product.description = description;
    if (image !== undefined) product.image = image;
    if (price !== undefined) product.price = price;
    if (category !== undefined) product.category = category;
    if (stock !== undefined) product.stock = stock;
    if (isAvailable !== undefined) product.isAvailable = isAvailable;
    if (inAuction !== undefined) product.inAuction = inAuction;

    await product.save();

    res.status(200).json({
      success: true,
      message: 'تم تحديث المنتج بنجاح',
      data: { product }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'خطأ في تحديث المنتج',
      error: error.message
    });
  }
};

// @desc    حذف منتج
// @route   DELETE /api/products/:id
// @access  Private/Admin
export const deleteProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      res.status(404).json({
        success: false,
        message: 'المنتج غير موجود'
      });
      return;
    }

    // التحقق من أن المنتج مش في مزاد نشط
    if (product.inAuction) {
      res.status(400).json({
        success: false,
        message: 'لا يمكن حذف منتج موجود في مزاد نشط'
      });
      return;
    }

    await product.deleteOne();

    res.status(200).json({
      success: true,
      message: 'تم حذف المنتج بنجاح'
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'خطأ في حذف المنتج',
      error: error.message
    });
  }
};

// @desc    الحصول على الفئات المتاحة
// @route   GET /api/products/categories
// @access  Public
export const getCategories = async (req: Request, res: Response): Promise<void> => {
  try {
    const categories = await Product.distinct('category');

    res.status(200).json({
      success: true,
      data: { categories }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب الفئات',
      error: error.message
    });
  }
};

// @desc    تحديث المخزون
// @route   PATCH /api/products/:id/stock
// @access  Private/Admin
export const updateStock = async (req: Request, res: Response): Promise<void> => {
  try {
    const { quantity, operation } = req.body;

    if (!['add', 'subtract', 'set'].includes(operation)) {
      res.status(400).json({
        success: false,
        message: 'العملية يجب أن تكون add أو subtract أو set'
      });
      return;
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      res.status(404).json({
        success: false,
        message: 'المنتج غير موجود'
      });
      return;
    }

    // تنفيذ العملية
    if (operation === 'add') {
      product.stock += Number(quantity);
    } else if (operation === 'subtract') {
      product.stock -= Number(quantity);
      if (product.stock < 0) product.stock = 0;
    } else if (operation === 'set') {
      product.stock = Number(quantity);
    }

    await product.save();

    res.status(200).json({
      success: true,
      message: 'تم تحديث المخزون بنجاح',
      data: {
        product: {
          _id: product._id,
          name: product.name,
          stock: product.stock
        }
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'خطأ في تحديث المخزون',
      error: error.message
    });
  }
};