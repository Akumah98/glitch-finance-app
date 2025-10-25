import mongoose, { Document, Schema } from 'mongoose';

export interface IIncomeTransaction extends Document {
  userId: mongoose.Types.ObjectId;
  incomeId: mongoose.Types.ObjectId;
  amount: number;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

const IncomeTransactionSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  incomeId: {
    type: Schema.Types.ObjectId,
    ref: 'Income',
    required: true,
    index: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0.01
  },
  description: {
    type: String,
    trim: true,
    default: ''
  }
}, {
  timestamps: true
});

// Compound index for efficient queries
IncomeTransactionSchema.index({ userId: 1, createdAt: -1 });
IncomeTransactionSchema.index({ incomeId: 1, createdAt: -1 });

export default mongoose.model<IIncomeTransaction>('IncomeTransaction', IncomeTransactionSchema);
