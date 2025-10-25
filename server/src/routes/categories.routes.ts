import { Router, Request, Response } from 'express';
import { auth } from '../middleware/auth.middleware';
import Category from '../models/category.model';
import Spending from '../models/spending.model';

const router = Router();

// GET /api/categories - Get user's categories with totals
router.get('/', auth, async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    let categories = await (Category as any).findByUserId(req.user._id);

    // If no categories exist, create default categories
    if (categories.length === 0) {
      const defaultCategories = [
        { name: 'Food & Drinks', icon: 'restaurant-outline', color: '#FF6B6B' },
        { name: 'Shopping', icon: 'cart-outline', color: '#4ECDC4' },
        { name: 'Transport', icon: 'car-outline', color: '#45B7D1' },
        { name: 'Bills', icon: 'document-text-outline', color: '#96CEB4' },
        { name: 'Entertainment', icon: 'game-controller-outline', color: '#FFEEAD' },
        { name: 'Savings', icon: 'wallet-outline', color: '#9C27B0' },
        { name: 'Xels', icon: 'logo-bitcoin', color: '#FF9800' },
        { name: 'Betting', icon: 'dice-outline', color: '#F44336' },
        { name: 'Forex', icon: 'trending-up-outline', color: '#4CAF50' },
      ];

      const createdCategories = [];
      for (const categoryData of defaultCategories) {
        const category = new Category({
          userId: req.user._id,
          name: categoryData.name,
          icon: categoryData.icon,
          color: categoryData.color,
          amount: 0
        });
        await category.save();
        createdCategories.push({
          id: category._id,
          name: category.name,
          icon: category.icon,
          color: category.color,
          amount: category.amount
        });
      }

      categories = createdCategories;
    }

    // Get spending totals for each category
    const categoriesWithTotals = await Promise.all(
      categories.map(async (category: any) => {
        const spendingTotal = await Spending.aggregate([
          {
            $match: {
              userId: category.userId,
              categoryId: category._id
            }
          },
          {
            $group: {
              _id: null,
              total: { $sum: '$amount' }
            }
          }
        ]);

        return {
          id: category._id,
          name: category.name,
          icon: category.icon,
          color: category.color,
          amount: spendingTotal[0]?.total || 0
        };
      })
    );

    res.json({
      success: true,
      categories: categoriesWithTotals
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve categories'
    });
  }
});

// POST /api/categories - Create or update categories
router.post('/', auth, async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const { categories } = req.body;

    if (!Array.isArray(categories)) {
      return res.status(400).json({
        success: false,
        message: 'Categories must be an array'
      });
    }

    const savedCategories = [];

    for (const categoryData of categories) {
      const { name, icon, color } = categoryData;

      if (!name || !icon || !color) {
        continue; // Skip invalid categories
      }

      // Try to find existing category or create new one
      let category = await (Category as any).findByUserIdAndName(req.user._id, name);

      if (category) {
        // Update existing category
        category.icon = icon;
        category.color = color;
        await category.save();
      } else {
        // Create new category
        category = new Category({
          userId: req.user._id,
          name,
          icon,
          color,
          amount: 0
        });
        await category.save();
      }

      savedCategories.push({
        id: category._id,
        name: category.name,
        icon: category.icon,
        color: category.color,
        amount: category.amount
      });
    }

    res.json({
      success: true,
      message: 'Categories saved successfully',
      categories: savedCategories
    });
  } catch (error) {
    console.error('Save categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save categories'
    });
  }
});

export default router;
