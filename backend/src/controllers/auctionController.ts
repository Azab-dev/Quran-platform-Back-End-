import { Request, Response } from 'express';
import Auction from '../models/Auction';
import Product from '../models/Product';
import User from '../models/User';
import Transaction, { ITransactionDocument } from '../models/Transaction';

// @desc    إنشاء مزاد جديد
// @route   POST /api/auctions
// @access  Private/Admin
export const createAuction = async (req: Request, res: Response): Promise<void> => {
  try {
    const { productId, startingPrice, startDate, endDate } = req.body;

    const product = await Product.findById(productId);

    if (!product) {
      res.status(404).json({
        success: false,
        message: 'المنتج غير موجود'
      });
      return;
    }

    if (product.inAuction) {
      res.status(400).json({
        success: false,
        message: 'المنتج موجود بالفعل في مزاد'
      });
      return;
    }

    product.inAuction = true;
    await product.save();

    const auction = await Auction.create({
      productId: product._id,
      startingPrice,
      currentBid: startingPrice,
      startDate,
      endDate,
      status: new Date() >= new Date(startDate) ? 'active' : 'upcoming',
      bids: []
    });

    res.status(201).json({
      success: true,
      message: 'تم إنشاء المزاد بنجاح',
      data: { auction }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'خطأ في إنشاء المزاد',
      error: error.message
    });
  }
};

// @desc    الحصول على جميع المزادات
// @route   GET /api/auctions
// @access  Public
export const getAllAuctions = async (req: Request, res: Response): Promise<void> => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const filter: any = {};
    if (status) filter.status = status;

    const auctions = await Auction.find(filter)
      .populate('productId', 'name image description category')
      .populate('highestBidder', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip(skip);

    const total = await Auction.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: {
        auctions,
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
      message: 'خطأ في جلب المزادات',
      error: error.message
    });
  }
};

// @desc    الحصول على مزاد واحد
// @route   GET /api/auctions/:id
// @access  Public
export const getAuctionById = async (req: Request, res: Response): Promise<void> => {
  try {
    const auction = await Auction.findById(req.params.id)
      .populate('productId')
      .populate('highestBidder', 'name avatar points')
      .populate('bids.userId', 'name avatar');

    if (!auction) {
      res.status(404).json({
        success: false,
        message: 'المزاد غير موجود'
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: { auction }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب بيانات المزاد',
      error: error.message
    });
  }
};

// @desc    تقديم عرض على مزاد
// @route   POST /api/auctions/:id/bid
// @access  Private
export const placeBid = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!(req as any).user) {
      res.status(401).json({
        success: false,
        message: 'غير مصرح لك بالوصول'
      });
      return;
    }

    const { amount } = req.body;
    const auction = await Auction.findById(req.params.id);

    if (!auction) {
      res.status(404).json({
        success: false,
        message: 'المزاد غير موجود'
      });
      return;
    }

    if (auction.status !== 'active') {
      res.status(400).json({
        success: false,
        message: 'المزاد غير نشط'
      });
      return;
    }

    if (new Date() > auction.endDate) {
      res.status(400).json({
        success: false,
        message: 'انتهى المزاد'
      });
      return;
    }

    if (amount <= auction.currentBid) {
      res.status(400).json({
        success: false,
        message: `العرض يجب أن يكون أكبر من ${auction.currentBid} نقطة`
      });
      return;
    }

    const user = await User.findById((req as any).user._id);

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'المستخدم غير موجود'
      });
      return;
    }

    if (user.points < amount) {
      res.status(400).json({
        success: false,
        message: `رصيدك الحالي: ${user.points} نقطة. تحتاج إلى: ${amount} نقطة`
      });
      return;
    }

    auction.currentBid = amount;
    auction.highestBidder = user._id;
    auction.bids.push({
      userId: user._id,
      amount,
      timestamp: new Date()
    });

    await auction.save();

    res.status(200).json({
      success: true,
      message: 'تم تقديم العرض بنجاح',
      data: {
        auction: {
          _id: auction._id,
          currentBid: auction.currentBid,
          highestBidder: {
            _id: user._id,
            name: user.name
          }
        }
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'خطأ في تقديم العرض',
      error: error.message
    });
  }
};

// @desc    إنهاء مزاد
// @route   POST /api/auctions/:id/end
// @access  Private/Admin
export const endAuction = async (req: Request, res: Response): Promise<void> => {
  try {
    const auction = await Auction.findById(req.params.id)
      .populate('productId')
      .populate('highestBidder');

    if (!auction) {
      res.status(404).json({
        success: false,
        message: 'المزاد غير موجود'
      });
      return;
    }

    if (auction.status === 'ended') {
      res.status(400).json({
        success: false,
        message: 'المزاد منتهي بالفعل'
      });
      return;
    }

    auction.status = 'ended';

    if (auction.highestBidder) {
      const winner = await User.findById(auction.highestBidder);
      const product: any = auction.productId;

      if (winner && product) {
        const balanceBefore = winner.points;
        winner.points -= auction.currentBid;
        await winner.save();

        product.stock -= 1;
        product.inAuction = false;
        await product.save();

        await Transaction.create({
          userId: winner._id,
          productId: product._id,
          type: 'auction_win',
          pointsAmount: -auction.currentBid,
          balanceBefore,
          balanceAfter: winner.points,
          status: 'completed',
          description: `فوز في مزاد: ${product.name}`,
          metadata: {
            auctionId: auction._id.toString()
          }
        });

        auction.winner = winner._id;
      }
    } else {
      const product: any = auction.productId;
      if (product) {
        product.inAuction = false;
        await product.save();
      }
    }

    await auction.save();

    res.status(200).json({
      success: true,
      message: 'تم إنهاء المزاد بنجاح',
      data: { auction }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'خطأ في إنهاء المزاد',
      error: error.message
    });
  }
};