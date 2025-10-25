import { Router, Request, Response } from 'express';
import { auth } from '../middleware/auth.middleware';
import Spending from '../models/spending.model';
import Category from '../models/category.model';

const router = Router();

// GET /api/spending - Get user's spending records
router.get('/', auth, async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const limit = parseInt(req.query.limit as string) || 50;
    const spending = await (Spending as any).findByUserId(req.user._id, limit);

    const spendingData = spending.map((item: any) => ({
      id: item._id,
      categoryName: item.categoryName,
      amount: item.amount,
      description: item.description,
      importance: item.importance,
      date: item.date,
      createdAt: item.createdAt
    }));

    res.json({
      success: true,
      spending: spendingData
    });
  } catch (error) {
    console.error('Get spending error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve spending records'
    });
  }
});

// POST /api/spending - Add new spending record
router.post('/', auth, async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const { categoryName, amount, description, importance } = req.body;

    // Validate required fields
    if (!categoryName || !amount || !description || !importance) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }

    // Validate amount
    if (isNaN(amount) || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Amount must be a positive number'
      });
    }

    // Validate importance
    // Removed restriction to allow any importance value

    // Find the category to get its ID
    const category = await (Category as any).findByUserIdAndName(req.user._id, categoryName);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Create new spending record
    const spending = new Spending({
      userId: req.user._id,
      categoryId: category._id,
      categoryName,
      amount: parseFloat(amount),
      description,
      importance
    });

    await spending.save();

    // Update category total
    const totalSpending = await Spending.aggregate([
      { $match: { userId: req.user._id, categoryId: category._id } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    category.amount = totalSpending[0]?.total || 0;
    await category.save();

    console.log(`Spending added for user ${req.user._id}:`, {
      categoryName,
      amount,
      description,
      importance
    });

    res.json({
      success: true,
      message: 'Spending record added successfully',
      spending: {
        id: spending._id,
        categoryName: spending.categoryName,
        amount: spending.amount,
        description: spending.description,
        importance: spending.importance,
        date: spending.date,
        createdAt: spending.createdAt
      },
      updatedCategory: {
        id: category._id,
        name: category.name,
        amount: category.amount
      }
    });
  } catch (error) {
    console.error('Add spending error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add spending record'
    });
  }
});

// GET /api/spending/recent - Get recent transactions
router.get('/recent', auth, async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const limit = parseInt(req.query.limit as string) || 10;
    const spending = await (Spending as any).findByUserId(req.user._id, limit);

    const transactions = spending.map((item: any) => ({
      id: item._id,
      category: item.categoryName,
      description: item.description,
      amount: item.amount,
      type: 'expense', // All spending is expense for now
      date: item.date.toISOString().split('T')[0], // Format as date string
      importance: item.importance
    }));

    res.json({
      success: true,
      transactions
    });
  } catch (error) {
    console.error('Get recent transactions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve recent transactions'
    });
  }
});

export default router;
