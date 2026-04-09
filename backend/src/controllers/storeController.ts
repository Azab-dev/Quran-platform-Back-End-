import { Request, Response } from 'express';
import Product from '../models/Product';
import User from '../models/User';
import Transaction, { ITransactionDocument } from '../models/Transaction';
import mongoose from 'mongoose';

// @desc    شراء منتج
// @route   POST /api/store/purchase
// @access  Private
export const purchaseProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!(req as any).user) {
      res.status(401).json({
        success: false,
        message: 'غير مصرح لك بالوصول'
      });
      return;
    }

    const { productId, quantity = 1 } = req.body;

    // 1. جلب المنتج
    const product = await Product.findById(productId);

    if (!product) {
      res.status(404).json({
        success: false,
        message: 'المنتج غير موجود'
      });
      return;
    }

    // 2. التحقق من توفر المنتج
    if (!product.isAvailable) {
      res.status(400).json({
        success: false,
        message: 'المنتج غير متاح حالياً'
      });
      return;
    }

    // 3. التحقق من أن المنتج مش في مزاد
    if (product.inAuction) {
      res.status(400).json({
        success: false,
        message: 'هذا المنتج موجود في مزاد. لا يمكن شراؤه مباشرة'
      });
      return;
    }

    // 4. التحقق من المخزون
    if (product.stock < quantity) {
      res.status(400).json({
        success: false,
        message: `المخزون المتاح: ${product.stock} فقط`
      });
      return;
    }

    // 5. حساب التكلفة الكلية
    const totalCost = product.price * quantity;

    // 6. جلب المستخدم
    const user = await User.findById((req as any).user._id);

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'المستخدم غير موجود'
      });
      return;
    }

    // 7. التحقق من رصيد النقاط
    if (user.points < totalCost) {
      res.status(400).json({
        success: false,
        message: `رصيدك الحالي: ${user.points} نقطة. تحتاج إلى: ${totalCost} نقطة`
      });
      return;
    }

    // 8. خصم النقاط
    const balanceBefore = user.points;
    user.points -= totalCost;
    await user.save();

    // 9. خصم من المخزون
    product.stock -= quantity;
    await product.save();

    // 10. تسجيل المعاملة
    const transaction: ITransactionDocument = await Transaction.create({
      userId: user._id,
      productId: product._id,
      type: 'purchase',
      pointsAmount: -totalCost,
      balanceBefore,
      balanceAfter: user.points,
      status: 'completed',
      description: `شراء ${quantity}x ${product.name}`,
      metadata: {
        quantity
      }
    });

    res.status(200).json({
      success: true,
      message: 'تم الشراء بنجاح',
      data: {
        transaction: {
          _id: transaction._id,
          productName: product.name,
          quantity,
          totalCost,
          balanceBefore,
          balanceAfter: user.points,
          createdAt: transaction.createdAt
        }
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'خطأ في عملية الشراء',
      error: error.message
    });
  }
};

// @desc    الحصول على سجل المشتريات
// @route   GET /api/store/history
// @access  Private
export const getPurchaseHistory = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!(req as any).user) {
      res.status(401).json({
        success: false,
        message: 'غير مصرح لك بالوصول'
      });
      return;
    }

    const { page = 1, limit = 10 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    // جلب المعاملات
    const transactions = await Transaction.find({
      userId: (req as any).user._id,
      type: 'purchase',
      status: 'completed'
    })
      .populate('productId', 'name image price category')
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip(skip);

    // العدد الكلي
    const total = await Transaction.countDocuments({
      userId: (req as any).user._id,
      type: 'purchase',
      status: 'completed'
    });

    res.status(200).json({
      success: true,
      data: {
        transactions,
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
      message: 'خطأ في جلب سجل المشتريات',
      error: error.message
    });
  }
};

// @desc    الحصول على إحصائيات المتجر (للأدمن)
// @route   GET /api/store/stats
// @access  Private/Admin
export const getStoreStats = async (req: Request, res: Response): Promise<void> => {
  try {
    // إجمالي المبيعات (النقاط)
    const totalSales = await Transaction.aggregate([
      {
        $match: {
          type: 'purchase',
          status: 'completed'
        }
      },
      {
        $group: {
          _id: null,
          totalPoints: { $sum: { $abs: '$pointsAmount' } },
          totalTransactions: { $sum: 1 }
        }
      }
    ]);

    // أكثر المنتجات مبيعاً
    const topProducts = await Transaction.aggregate([
      {
        $match: {
          type: 'purchase',
          status: 'completed'
        }
      },
      {
        $group: {
          _id: '$productId',
          totalSold: { $sum: 1 },
          totalPoints: { $sum: { $abs: '$pointsAmount' } }
        }
      },
      {
        $sort: { totalSold: -1 }
      },
      {
        $limit: 5
      },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product'
        }
      },
      {
        $unwind: '$product'
      },
      {
        $project: {
          productName: '$product.name',
          totalSold: 1,
          totalPoints: 1
        }
      }
    ]);

    // أكثر المشترين نشاطاً
    const topBuyers = await Transaction.aggregate([
      {
        $match: {
          type: 'purchase',
          status: 'completed'
        }
      },
      {
        $group: {
          _id: '$userId',
          totalPurchases: { $sum: 1 },
          totalSpent: { $sum: { $abs: '$pointsAmount' } }
        }
      },
      {
        $sort: { totalSpent: -1 }
      },
      {
        $limit: 5
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      {
        $unwind: '$user'
      },
      {
        $project: {
          userName: '$user.name',
          totalPurchases: 1,
          totalSpent: 1
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalPoints: totalSales[0]?.totalPoints || 0,
          totalTransactions: totalSales[0]?.totalTransactions || 0
        },
        topProducts,
        topBuyers
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب الإحصائيات',
      error: error.message
    });
  }
};

// @desc    استرجاع عملية شراء (للأدمن)
// @route   POST /api/store/refund/:transactionId
// @access  Private/Admin
export const refundPurchase = async (req: Request, res: Response): Promise<void> => {
  try {
    const { reason } = req.body;

    // 1. جلب المعاملة
    const transaction = await Transaction.findById(req.params.transactionId)
      .populate('userId')
      .populate('productId');

    if (!transaction) {
      res.status(404).json({
        success: false,
        message: 'المعاملة غير موجودة'
      });
      return;
    }

    // 2. التحقق من أن المعاملة شراء
    if (transaction.type !== 'purchase') {
      res.status(400).json({
        success: false,
        message: 'هذه المعاملة ليست عملية شراء'
      });
      return;
    }

    // 3. التحقق من أن المعاملة مكتملة
    if (transaction.status !== 'completed') {
      res.status(400).json({
        success: false,
        message: 'لا يمكن استرجاع معاملة غير مكتملة'
      });
      return;
    }

    // 4. جلب المستخدم والمنتج
    const user = await User.findById(transaction.userId);
    const product = await Product.findById(transaction.productId);

    if (!user || !product) {
      res.status(404).json({
        success: false,
        message: 'المستخدم أو المنتج غير موجود'
      });
      return;
    }

    // 5. إرجاع النقاط للمستخدم
    const refundAmount = Math.abs(transaction.pointsAmount);
    const balanceBefore = user.points;
    user.points += refundAmount;
    await user.save();

    // 6. إرجاع الكمية للمخزون
    const quantity = transaction.metadata?.quantity || 1;
    product.stock += quantity;
    await product.save();

    // 7. تسجيل معاملة الاسترجاع
    const refundTransaction: ITransactionDocument = await Transaction.create({
      userId: user._id,
      productId: product._id,
      type: 'refund',
      pointsAmount: refundAmount,
      balanceBefore,
      balanceAfter: user.points,
      status: 'completed',
      description: `استرجاع: ${product.name}`,
      metadata: {
        originalTransactionId: transaction._id.toString(),
        adminId: (req as any).user?._id.toString(),
        reason: reason || 'استرجاع من قبل الإدارة',
        quantity
      }
    });

    // 8. تحديث حالة المعاملة الأصلية
    transaction.status = 'cancelled';
    await transaction.save();

    res.status(200).json({
      success: true,
      message: 'تم استرجاع المبلغ بنجاح',
      data: {
        refund: {
          _id: refundTransaction._id,
          amount: refundAmount,
          productName: product.name,
          userName: user.name,
          balanceAfter: user.points,
          reason: reason || 'استرجاع من قبل الإدارة'
        }
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'خطأ في عملية الاسترجاع',
      error: error.message
    });
  }
};