import mongoose, { Document, Schema, Model, Query } from 'mongoose';

export interface ISpending extends Document {
  userId: mongoose.Types.ObjectId;
  categoryId: mongoose.Types.ObjectId;
  categoryName: string;
  amount: number;
  description: string;
  importance: string;
  date: Date;
  createdAt: Date;
  updatedAt: Date;
}

const SpendingSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  categoryId: {
    type: Schema.Types.ObjectId,
    ref: 'Category',
    required: true,
    index: true
  },
  categoryName: {
    type: String,
    required: true,
    trim: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  importance: {
    type: String,
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for efficient querying
SpendingSchema.index({ userId: 1, date: -1 });
SpendingSchema.index({ categoryId: 1, date: -1 });

SpendingSchema.statics.findByUserId = function(userId: string, limit?: number) {
  const query = this.find({ userId }).sort({ date: -1 });
  if (limit) {
    query.limit(limit);
  }
  return query;
};

SpendingSchema.statics.findByCategoryId = function(categoryId: string, limit?: number) {
  const query = this.find({ categoryId }).sort({ date: -1 });
  if (limit) {
    query.limit(limit);
  }
  return query;
};

SpendingSchema.statics.getTotalByCategory = function(userId: string, categoryId: string) {
  return this.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId), categoryId: new mongoose.Types.ObjectId(categoryId) } },
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ]);
};

export default mongoose.model<ISpending>('Spending', SpendingSchema);
