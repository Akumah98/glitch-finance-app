import { Router, Request, Response } from 'express';
import { auth } from '../middleware/auth.middleware';
import ChartData from '../models/chartData.model';

const router = Router();

// GET /api/chart-data - Get all chart data points for the authenticated user
router.get('/', auth, async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const chartData = await (ChartData as any).findByUserId(req.user._id);

    const dataPoints = chartData.map((item: any) => ({
      id: item._id,
      timestamp: item.timestamp,
      income: item.income,
      spending: item.spending,
      net: item.net,
      intervalIndex: item.intervalIndex
    }));

    res.json({
      success: true,
      dataPoints
    });
  } catch (error) {
    console.error('Get chart data error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve chart data'
    });
  }
});

// POST /api/chart-data - Add new chart data point
router.post('/', auth, async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const { income, spending, intervalIndex } = req.body;

    // Validate required fields
    if (income === undefined || spending === undefined || intervalIndex === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Income, spending, and intervalIndex are required'
      });
    }

    // Calculate net
    const net = income - spending;

    // Create new chart data point
    const chartData = new ChartData({
      userId: req.user._id,
      timestamp: new Date(),
      income: parseFloat(income),
      spending: parseFloat(spending),
      net,
      intervalIndex: parseInt(intervalIndex)
    });

    await chartData.save();

    console.log(`Chart data point added for user ${req.user._id}:`, {
      income,
      spending,
      net,
      intervalIndex
    });

    res.json({
      success: true,
      message: 'Chart data point added successfully',
      dataPoint: {
        id: chartData._id,
        timestamp: chartData.timestamp,
        income: chartData.income,
        spending: chartData.spending,
        net: chartData.net,
        intervalIndex: chartData.intervalIndex
      }
    });
  } catch (error) {
    console.error('Add chart data error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add chart data point'
    });
  }
});

// DELETE /api/chart-data - Clear all chart data for the authenticated user
router.delete('/', auth, async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    await ChartData.deleteMany({ userId: req.user._id });

    res.json({
      success: true,
      message: 'All chart data cleared successfully'
    });
  } catch (error) {
    console.error('Clear chart data error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to clear chart data'
    });
  }
});

export default router;
