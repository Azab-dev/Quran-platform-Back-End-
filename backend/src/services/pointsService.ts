import User from '../models/User';
import Transaction, { ITransactionDocument } from '../models/Transaction';

/**
 * منح نقاط لمستخدم
 */
export const awardPointsToUser = async (
  userId: string,
  points: number,
  reason: string,
  adminId?: string
): Promise<ITransactionDocument> => {
  const user = await User.findById(userId);

  if (!user) {
    throw new Error('المستخدم غير موجود');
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
    description: reason,
    metadata: {
      adminId,
      reason
    }
  });

  return transaction;
};

/**
 * خصم نقاط من مستخدم
 */
export const deductPointsFromUser = async (
  userId: string,
  points: number,
  reason: string,
  adminId?: string
): Promise<ITransactionDocument> => {
  const user = await User.findById(userId);

  if (!user) {
    throw new Error('المستخدم غير موجود');
  }

  if (user.points < points) {
    throw new Error('رصيد النقاط غير كافٍ');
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
    description: reason,
    metadata: {
      adminId,
      reason
    }
  });

  return transaction;
};

/**
 * التحقق من رصيد المستخدم
 */
export const checkUserBalance = async (userId: string, requiredPoints: number): Promise<boolean> => {
  const user = await User.findById(userId);
  
  if (!user) {
    throw new Error('المستخدم غير موجود');
  }

  return user.points >= requiredPoints;
};