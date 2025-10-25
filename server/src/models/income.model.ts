import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IIncome extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  icon: string;
  color: string;
  amount: number;
  createdAt: Date;
  updatedAt: Date;
}

const IncomeSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  icon: {
    type: String,
    required: true
  },
  color: {
    type: String,
    default: '#00ff00'
  },
  amount: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true
});

// Compound index for userId and name to ensure unique income stream names per user
IncomeSchema.index({ userId: 1, name: 1 }, { unique: true });

IncomeSchema.statics.findByUserId = function(userId: string) {
  return this.find({ userId });
};

IncomeSchema.statics.findByUserIdAndName = function(userId: string, name: string) {
  return this.findOne({ userId, name });
};

export default mongoose.model<IIncome>('Income', IncomeSchema);
