import mongoose, { Document, Schema } from 'mongoose';

export interface IChartData extends Document {
  userId: mongoose.Types.ObjectId;
  timestamp: Date;
  income: number;
  spending: number;
  net: number;
  intervalIndex: number;
  createdAt: Date;
  updatedAt: Date;
}

const ChartDataSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  timestamp: {
    type: Date,
    required: true,
    default: Date.now
  },
  income: {
    type: Number,
    required: true,
    default: 0
  },
  spending: {
    type: Number,
    required: true,
    default: 0
  },
  net: {
    type: Number,
    required: true,
    default: 0
  },
  intervalIndex: {
    type: Number,
    required: true,
    default: 0
  }
}, {
  timestamps: true
});

// Index for efficient querying by user and timestamp
ChartDataSchema.index({ userId: 1, timestamp: 1 });
ChartDataSchema.index({ userId: 1, intervalIndex: 1 });

// Static method to find all data points for a user
ChartDataSchema.statics.findByUserId = function(userId: string) {
  return this.find({ userId }).sort({ intervalIndex: 1, timestamp: 1 });
};

// Static method to get the latest interval index for a user
ChartDataSchema.statics.getLatestIntervalIndex = async function(userId: string) {
  const latest = await this.findOne({ userId }).sort({ intervalIndex: -1 }).limit(1);
  return latest ? latest.intervalIndex : -1;
};

export default mongoose.model<IChartData>('ChartData', ChartDataSchema);
