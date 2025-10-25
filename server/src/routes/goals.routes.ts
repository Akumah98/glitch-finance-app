import { Router, Request, Response } from 'express';
import { auth } from '../middleware/auth.middleware';
import Goals from '../models/goals.model';

const router = Router();

// GET /api/goals - Get user's goals
router.get('/', auth, async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const goals = await Goals.findByUserId(req.user._id);

    if (!goals) {
      // Return default goals if none exist
      return res.json({
        success: true,
        goals: {
          weeklyGoal: 0,
          monthlyGoal: 0,
          yearlyGoal: 0,
        }
      });
    }

    res.json({
      success: true,
      goals: {
        weeklyGoal: goals.weeklyGoal,
        monthlyGoal: goals.monthlyGoal,
        yearlyGoal: goals.yearlyGoal,
      }
    });
  } catch (error) {
    console.error('Get goals error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve goals'
    });
  }
});

// POST /api/goals - Save/update user's goals
router.post('/', auth, async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const { weeklyGoal, monthlyGoal, yearlyGoal } = req.body;

    // Validate input
    if (weeklyGoal < 0 || monthlyGoal < 0 || yearlyGoal < 0) {
      return res.status(400).json({
        success: false,
        message: 'Goals cannot be negative'
      });
    }

    // Find existing goals or create new ones
    let goals = await Goals.findByUserId(req.user._id);

    if (goals) {
      // Update existing goals
      goals.weeklyGoal = weeklyGoal;
      goals.monthlyGoal = monthlyGoal;
      goals.yearlyGoal = yearlyGoal;
      await goals.save();
    } else {
      // Create new goals document
      goals = new Goals({
        userId: req.user._id,
        weeklyGoal,
        monthlyGoal,
        yearlyGoal,
      });
      await goals.save();
    }

    console.log(`Goals saved for user ${req.user._id}:`, {
      weeklyGoal,
      monthlyGoal,
      yearlyGoal
    });

    res.json({
      success: true,
      message: 'Goals saved successfully',
      goals: {
        weeklyGoal: goals.weeklyGoal,
        monthlyGoal: goals.monthlyGoal,
        yearlyGoal: goals.yearlyGoal,
      }
    });
  } catch (error) {
    console.error('Save goals error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save goals'
    });
  }
});

export default router;
