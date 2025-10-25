import { Schema, model, Document, Model } from 'mongoose';

export interface IGoals extends Document {
  userId: string;
  weeklyGoal: number;
  monthlyGoal: number;
  yearlyGoal: number;
  createdAt: Date;
  updatedAt: Date;
}

interface IGoalsModel extends Model<IGoals> {
  findByUserId(userId: string): Promise<IGoals | null>;
}

const goalsSchema = new Schema<IGoals, IGoalsModel>({
  userId: {
    type: String,
    required: [true, 'User ID is required'],
    index: true,
    unique: true, // One goals document per user
  },
  weeklyGoal: {
    type: Number,
    default: 0,
    min: [0, 'Weekly goal cannot be negative'],
  },
  monthlyGoal: {
    type: Number,
    default: 0,
    min: [0, 'Monthly goal cannot be negative'],
  },
  yearlyGoal: {
    type: Number,
    default: 0,
    min: [0, 'Yearly goal cannot be negative'],
  },
}, {
  timestamps: true,
});

// Static method to find goals by user ID
goalsSchema.statics.findByUserId = async function(userId: string): Promise<IGoals | null> {
  return this.findOne({ userId });
};

// Remove version key from JSON output
goalsSchema.methods.toJSON = function() {
  const goals = this.toObject();
  delete goals.__v;
  return goals;
};

const Goals = model<IGoals, IGoalsModel>('Goals', goalsSchema);

export default Goals;
