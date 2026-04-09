import Auction from '../models/Auction';
import Product from '../models/Product';
import User from '../models/User';
import Transaction from '../models/Transaction';

/**
 * إنهاء مزاد منتهي تلقائياً
 */
export const closeExpiredAuction = async (auctionId: string): Promise<void> => {
  const auction = await Auction.findById(auctionId)
    .populate('productId')
    .populate('highestBidder');

  if (!auction) {
    throw new Error('المزاد غير موجود');
  }

  if (auction.status === 'ended') {
    return;
  }

  if (new Date() < auction.endDate) {
    throw new Error('المزاد لم ينته بعد');
  }

  auction.status = 'ended';

  // إذا كان هناك فائز
  if (auction.highestBidder) {
    const winner = await User.findById(auction.highestBidder);
    const product: any = auction.productId;

    if (winner && product) {
      // خصم النقاط
      const balanceBefore = winner.points;
      winner.points -= auction.currentBid;
      await winner.save();

      // تحديث المخزون
      product.stock -= 1;
      product.inAuction = false;
      await product.save();

      // تسجيل المعاملة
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
    // لا يوجد فائز - إرجاع المنتج للمتجر
    const product: any = auction.productId;
    if (product) {
      product.inAuction = false;
      await product.save();
    }
  }

  await auction.save();
};

/**
 * التحقق من المزادات المنتهية وإنهاؤها
 */
export const checkAndCloseExpiredAuctions = async (): Promise<void> => {
  const expiredAuctions = await Auction.find({
    status: 'active',
    endDate: { $lte: new Date() }
  });

  for (const auction of expiredAuctions) {
    try {
      await closeExpiredAuction(auction._id.toString());
    } catch (error) {
      console.error(`خطأ في إنهاء المزاد ${auction._id}:`, error);
    }
  }
};