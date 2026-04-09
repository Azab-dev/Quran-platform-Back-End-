import { Request, Response } from 'express';
import User from '../models/User';
import Transaction, { ITransactionDocument } from '../models/Transaction';

// @desc    منح نقاط لمستخدم
// @route   POST /api/points/award
// @access  Private/Admin
export const awardPoints = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId, points, reason } = req.body;

    const user = await User.findById(userId);

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'المستخدم غير موجود'
      });
      return;
    }

    const balanceBefore = user.points;
    user.points += points;
    await user.save();

    const transaction: ITransactionDocument = await Transaction.create({
      userId: user._id,
      type: 'points_award',
      pointsAmount: points,
      balanceBefore,
      balanceAfter: user.points,
      status: 'completed',
      description: reason || 'منح نقاط من الإدارة',
      metadata: {
        adminId: (req as any).user?._id.toString(),
        reason
      }
    });

    res.status(200).json({
      success: true,
      message: 'تم منح النقاط بنجاح',
      data: {
        transaction: {
          _id: transaction._id,
          userName: user.name,
          points,
          balanceAfter: user.points,
          reason
        }
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'خطأ في منح النقاط',
      error: error.message
    });
  }
};

// @desc    خصم نقاط من مستخدم
// @route   POST /api/points/deduct
// @access  Private/Admin
export const deductPoints = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId, points, reason } = req.body;

    const user = await User.findById(userId);

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'المستخدم غير موجود'
      });
      return;
    }

    if (user.points < points) {
      res.status(400).json({
        success: false,
        message: `رصيد المستخدم الحالي: ${user.points} نقطة فقط`
      });
      return;
    }

    const balanceBefore = user.points;
    user.points -= points;
    await user.save();

    const transaction: ITransactionDocument = await Transaction.create({
      userId: user._id,
      type: 'points_deduct',
      pointsAmount: -points,
      balanceBefore,
      balanceAfter: user.points,
      status: 'completed',
      description: reason || 'خصم نقاط من الإدارة',
      metadata: {
        adminId: (req as any).user?._id.toString(),
        reason
      }
    });

    res.status(200).json({
      success: true,
      message: 'تم خصم النقاط بنجاح',
      data: {
        transaction: {
          _id: transaction._id,
          userName: user.name,
          points: -points,
          balanceAfter: user.points,
          reason
        }
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'خطأ في خصم النقاط',
      error: error.message
    });
  }
};

// @desc    سجل تحركات النقاط لمستخدم
// @route   GET /api/points/history/:userId
// @access  Private/Admin
export const getPointsHistory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const transactions = await Transaction.find({
      userId: req.params.userId,
      type: { $in: ['points_award', 'points_deduct', 'purchase', 'auction_win', 'refund'] }
    })
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip(skip);

    const total = await Transaction.countDocuments({
      userId: req.params.userId,
      type: { $in: ['points_award', 'points_deduct', 'purchase', 'auction_win', 'refund'] }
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
      message: 'خطأ في جلب السجل',
      error: error.message
    });
  }
};

// @desc    سجل تحركات النقاط للمستخدم الحالي
// @route   GET /api/points/my-history
// @access  Private (Student/Teacher/Admin)
export const getMyPointsHistory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    // Get current user ID from token
    const userId = (req as any).user?._id;

    const transactions = await Transaction.find({
      userId: userId,
      type: { $in: ['points_award', 'points_deduct', 'purchase', 'auction_win', 'refund'] }
    })
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip(skip);

    const total = await Transaction.countDocuments({
      userId: userId,
      type: { $in: ['points_award', 'points_deduct', 'purchase', 'auction_win', 'refund'] }
    });

    res.status(200).json({
      success: true,
      data: transactions, // مباشرة بدون nested object
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
        limit: Number(limit)
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب السجل',
      error: error.message
    });
  }
};

