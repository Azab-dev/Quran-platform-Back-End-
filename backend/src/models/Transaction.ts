import mongoose, { Schema, Document } from "mongoose";

export interface ITransactionDocument extends Document {
  userId: mongoose.Types.ObjectId;
  productId?: mongoose.Types.ObjectId;
  type:
    | "purchase"
    | "auction_win"
    | "points_award"
    | "points_deduct"
    | "refund";
  pointsAmount: number;
  balanceBefore: number;
  balanceAfter: number;
  status: "pending" | "completed" | "cancelled" | "failed";
  description: string;
  metadata?: {
    auctionId?: string;
    competitionId?: string;
    adminId?: string;
    reason?: string;
    quantity?: number;
    originalTransactionId?: string;
    rank?: number; 
  };
  createdAt?: Date;
}

const TransactionSchema = new Schema<ITransactionDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "معرف المستخدم مطلوب"],
    },
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      default: null,
    },
    type: {
      type: String,
      enum: [
        "purchase",
        "auction_win",
        "points_award",
        "points_deduct",
        "refund",
      ],
      required: [true, "نوع المعاملة مطلوب"],
    },
    pointsAmount: {
      type: Number,
      required: [true, "عدد النقاط مطلوب"],
    },
    balanceBefore: {
      type: Number,
      required: true,
    },
    balanceAfter: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "completed", "cancelled", "failed"],
      default: "completed",
    },
    description: {
      type: String,
      required: [true, "وصف المعاملة مطلوب"],
      trim: true,
    },
    metadata: {
      type: Object,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

// Indexes للأداء
TransactionSchema.index({ userId: 1, createdAt: -1 }); // أبحث عن أي طالب من الأحدث للأقدم
TransactionSchema.index({ type: 1, status: 1 }); //state و type أبحث عن نوع المعاملة بال
export default mongoose.model<ITransactionDocument>(
  "Transaction",
  TransactionSchema
);
