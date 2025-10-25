import mongoose, { Document, Schema } from 'mongoose';

export interface ICategory extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  icon: string;
  color: string;
  amount: number;
  createdAt: Date;
  updatedAt: Date;
}

const CategorySchema = new Schema({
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
    required: true
  },
  amount: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true
});

// Compound index for userId and name to ensure unique category names per user
CategorySchema.index({ userId: 1, name: 1 }, { unique: true });

CategorySchema.statics.findByUserId = function(userId: string) {
  return this.find({ userId });
};

CategorySchema.statics.findByUserIdAndName = function(userId: string, name: string) {
  return this.findOne({ userId, name });
};

export default mongoose.model<ICategory>('Category', CategorySchema);
