import mongoose, { Schema, Document } from 'mongoose';

export interface IProductDocument extends Document {
  name: string;
  description: string;
  image?: string;
  price: number;
  category: string;
  stock: number;
  isAvailable: boolean;
  inAuction: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const ProductSchema = new Schema<IProductDocument>(
  {
    name: {
      type: String,
      required: [true, 'اسم المنتج مطلوب'],
      trim: true,
      minlength: [3, 'اسم المنتج يجب أن يكون 3 أحرف على الأقل']
    },
    description: {
      type: String,
      required: [true, 'وصف المنتج مطلوب'],
      trim: true
    },
    image: {
      type: String,
      default: null
    },
    price: {
      type: Number,
      required: [true, 'سعر المنتج مطلوب'],
      min: [1, 'السعر يجب أن يكون أكبر من صفر']
    },
    category: {
      type: String,
      required: [true, 'فئة المنتج مطلوبة'],
      trim: true
    },
    stock: {
      type: Number,
      required: [true, 'الكمية المتاحة مطلوبة'],
      min: [0, 'الكمية لا يمكن أن تكون سالبة'],
      default: 0
    },
    isAvailable: {
      type: Boolean,
      default: true
    },
    inAuction: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

// Indexes لتسريع البحث
ProductSchema.index({ name: 'text', description: 'text' });
ProductSchema.index({ category: 1, isAvailable: 1 });
ProductSchema.index({ price: 1 });

export default mongoose.model<IProductDocument>('Product', ProductSchema);