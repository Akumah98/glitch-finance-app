import { Router, Request, Response } from 'express';
import { auth } from '../middleware/auth.middleware';
import Income from '../models/income.model';
import IncomeTransaction from '../models/incomeTransaction.model';

const router = Router();

// GET /api/income - Get user's income streams
router.get('/', auth, async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const income = await (Income as any).findByUserId(req.user._id);

    const incomeData = income.map((item: any) => ({
      id: item._id,
      name: item.name,
      icon: item.icon,
      amount: item.amount,
      createdAt: item.createdAt
    }));

    res.json({
      success: true,
      income: incomeData
    });
  } catch (error) {
    console.error('Get income error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve income streams'
    });
  }
});

// POST /api/income - Add new income stream
router.post('/', auth, async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const { name, icon } = req.body;

    // Validate required fields
    if (!name || !icon) {
      return res.status(400).json({
        success: false,
        message: 'Name and icon are required'
      });
    }

    // Check if income stream with same name already exists for this user
    const existingIncome = await (Income as any).findByUserIdAndName(req.user._id, name);
    if (existingIncome) {
      return res.status(409).json({
        success: false,
        message: 'Income stream with this name already exists'
      });
    }

    // Create new income stream
    const income = new Income({
      userId: req.user._id,
      name,
      icon,
      amount: 0 // Always start with 0
    });

    await income.save();

    res.json({
      success: true,
      income: {
        id: income._id,
        name: income.name,
        icon: income.icon,
        amount: income.amount,
        createdAt: income.createdAt
      }
    });
  } catch (error) {
    console.error('Create income error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create income stream'
    });
  }
});

// DELETE /api/income/:id - Delete income stream
router.delete('/:id', auth, async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const incomeId = req.params.id;

    const income = await Income.findOne({
      _id: incomeId,
      userId: req.user._id
    });

    if (!income) {
      return res.status(404).json({
        success: false,
        message: 'Income stream not found'
      });
    }

    await Income.deleteOne({ _id: incomeId });

    res.json({
      success: true,
      message: 'Income stream deleted successfully'
    });
  } catch (error) {
    console.error('Delete income error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete income stream'
    });
  }
});

// POST /api/income/:id/transaction - Add transaction to income stream
router.post('/:id/transaction', auth, async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const incomeId = req.params.id;
    const { amount, description } = req.body;

    // Validate amount
    if (!amount || isNaN(parseFloat(amount))) {
      return res.status(400).json({
        success: false,
        message: 'Valid amount is required'
      });
    }

    const transactionAmount = parseFloat(amount);
    if (transactionAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Amount must be greater than 0'
      });
    }

    // Find income stream and verify ownership
    const income = await Income.findOne({
      _id: incomeId,
      userId: req.user._id
    });

    if (!income) {
      return res.status(404).json({
        success: false,
        message: 'Income stream not found'
      });
    }

    // Create and save transaction record
    const transaction = new IncomeTransaction({
      userId: req.user._id,
      incomeId: income._id,
      amount: transactionAmount,
      description: description || ''
    });

    await transaction.save();

    // Update cumulative amount
    income.amount = (income.amount || 0) + transactionAmount;
    await income.save();

    res.json({
      success: true,
      message: 'Transaction added successfully',
      transaction: {
        id: transaction._id,
        amount: transaction.amount,
        description: transaction.description,
        createdAt: transaction.createdAt
      },
      income: {
        id: income._id,
        name: income.name,
        icon: income.icon,
        amount: income.amount,
        updatedAt: income.updatedAt
      }
    });
  } catch (error) {
    console.error('Add transaction error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add transaction'
    });
  }
});

// GET /api/income/transactions - Get all income transactions for user
router.get('/transactions', auth, async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Get transactions with income stream details
    const transactions = await IncomeTransaction.find({ userId: req.user._id })
      .populate('incomeId', 'name icon')
      .sort({ createdAt: -1 })
      .limit(100); // Limit to last 100 transactions

    const formattedTransactions = transactions.map((transaction: any) => ({
      id: transaction._id,
      amount: transaction.amount,
      description: transaction.description,
      createdAt: transaction.createdAt,
      incomeStream: {
        id: transaction.incomeId?._id,
        name: transaction.incomeId?.name,
        icon: transaction.incomeId?.icon
      }
    }));

    res.json({
      success: true,
      transactions: formattedTransactions
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve transactions'
    });
  }
});

export default router;
