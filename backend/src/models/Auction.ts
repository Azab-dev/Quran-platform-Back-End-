import mongoose, { Schema, Document } from 'mongoose';

export interface IBid {
  userId: mongoose.Types.ObjectId;
  amount: number;
  timestamp: Date;
}

export interface IAuctionDocument extends Document {
  productId: mongoose.Types.ObjectId;
  startingPrice: number;
  currentBid: number;
  highestBidder?: mongoose.Types.ObjectId;
  bids: IBid[];
  startDate: Date;
  endDate: Date;
  status: 'upcoming' | 'active' | 'ended' | 'cancelled';
  winner?: mongoose.Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

const BidSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
}, { _id: false });

const AuctionSchema = new Schema<IAuctionDocument>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'معرف المنتج مطلوب'],
      unique: true
    },
    startingPrice: {
      type: Number,
      required: [true, 'سعر البداية مطلوب'],
      min: [1, 'سعر البداية يجب أن يكون أكبر من صفر']
    },
    currentBid: {
      type: Number,
      required: true
    },
    highestBidder: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    bids: {
      type: [BidSchema],
      default: []
    },
    startDate: {
      type: Date,
      required: [true, 'تاريخ البداية مطلوب']
    },
    endDate: {
      type: Date,
      required: [true, 'تاريخ النهاية مطلوب']
    },
    status: {
      type: String,
      enum: ['upcoming', 'active', 'ended', 'cancelled'],
      default: 'upcoming'
    },
    winner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Validation: endDate يجب أن يكون بعد startDate
AuctionSchema.pre('save', function () {
  if (this.endDate <= this.startDate) {
    throw new Error('تاريخ النهاية يجب أن يكون بعد تاريخ البداية');
  }
});

// Index للبحث
AuctionSchema.index({ status: 1, endDate: 1 });// ابحث بـ status (حالة المسابقة)
AuctionSchema.index({ productId: 1 }); //رتب بـ startDate من الأحدث للأقدم

export default mongoose.model<IAuctionDocument>('Auction', AuctionSchema);