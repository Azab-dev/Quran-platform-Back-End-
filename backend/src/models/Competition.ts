import mongoose, { Schema, Document } from 'mongoose';

export interface IParticipant {
  userId: mongoose.Types.ObjectId;
  score?: number;
  rank?: number;
  pointsAwarded?: number;
  joinedAt: Date;
}

export interface ICompetitionDocument extends Document {
  title: string;
  description: string;
  type: 'memorization' | 'recitation' | 'tajweed' | 'other';
  pointsReward: {
    first: number;
    second: number;
    third: number;
    participation: number;
  };
  maxParticipants?: number;
  participants: IParticipant[];
  startDate: Date;
  endDate: Date;
  status: 'upcoming' | 'registration_open' | 'active' | 'completed' | 'cancelled';
  createdBy: mongoose.Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

const ParticipantSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  score: {
    type: Number,
    default: null
  },
  rank: {
    type: Number,
    default: null
  },
  pointsAwarded: {
    type: Number,
    default: 0
  },
  joinedAt: {
    type: Date,
    default: Date.now
  }
}, { _id: false });

const CompetitionSchema = new Schema<ICompetitionDocument>(
  {
    title: {
      type: String,
      required: [true, 'عنوان المسابقة مطلوب'],
      trim: true,
      minlength: [5, 'العنوان يجب أن يكون 5 أحرف على الأقل']
    },
    description: {
      type: String,
      required: [true, 'وصف المسابقة مطلوب'],
      trim: true
    },
    type: {
      type: String,
      enum: ['memorization', 'recitation', 'tajweed', 'other'],
      required: [true, 'نوع المسابقة مطلوب']
    },
    pointsReward: {
      first: {
        type: Number,
        required: [true, 'نقاط المركز الأول مطلوبة'],
        min: [0, 'النقاط لا يمكن أن تكون سالبة']
      },
      second: {
        type: Number,
        required: [true, 'نقاط المركز الثاني مطلوبة'],
        min: [0, 'النقاط لا يمكن أن تكون سالبة']
      },
      third: {
        type: Number,
        required: [true, 'نقاط المركز الثالث مطلوبة'],
        min: [0, 'النقاط لا يمكن أن تكون سالبة']
      },
      participation: {
        type: Number,
        required: [true, 'نقاط المشاركة مطلوبة'],
        min: [0, 'النقاط لا يمكن أن تكون سالبة'],
        default: 0
      }
    },
    maxParticipants: {
      type: Number,
      default: null
    },
    participants: {
      type: [ParticipantSchema],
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
      enum: ['upcoming', 'registration_open', 'active', 'completed', 'cancelled'],
      default: 'upcoming'
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'منشئ المسابقة مطلوب']
    }
  },
  {
    timestamps: true
  }
);

// Validation: endDate بعد startDate
CompetitionSchema.pre('save', function () {
  if (this.endDate <= this.startDate) {
    throw new Error('تاريخ النهاية يجب أن يكون بعد تاريخ البداية');
  }
});

// Index للبحث
CompetitionSchema.index({ status: 1, startDate: -1 });
CompetitionSchema.index({ type: 1 });

export default mongoose.model<ICompetitionDocument>('Competition', CompetitionSchema);