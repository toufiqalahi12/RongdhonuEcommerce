import express from 'express';
import Order from '../models/order.js';
import Product from '../models/product.js';
import { verifyToken, isAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// @route   GET /api/admin/analytics
// @desc    আজকের বিক্রি, মোট আয় ও লো-স্টক অ্যালার্ট
router.get('/analytics', verifyToken, isAdmin, async (req, res) => {
  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    // আজকের বিক্রি ও অর্ডার
    const todayStats = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startOfToday },
          status: { $ne: 'Cancelled' },
        },
      },
      {
        $group: {
          _id: null,
          todaySales: { $sum: '$totalAmount' },
          todayOrders: { $sum: 1 },
        },
      },
    ]);

    // সর্বমোট বিক্রি
    const totalStats = await Order.aggregate([
      { $match: { status: { $ne: 'Cancelled' } } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          totalOrders: { $sum: 1 },
        },
      },
    ]);

    // লো-স্টক সতর্কতা (স্টক <= ৫)
    const lowStockProducts = await Product.find({ stock: { $lte: 5 } }).select('name stock price image');

    res.json({
      todaySales: todayStats[0]?.todaySales || 0,
      todayOrders: todayStats[0]?.todayOrders || 0,
      totalRevenue: totalStats[0]?.totalRevenue || 0,
      totalOrders: totalStats[0]?.totalOrders || 0,
      lowStockProducts,
    });
  } catch (error) {
    res.status(500).json({ message: 'অ্যানালিটিক্স লোড করা যায়নি', error: error.message });
  }
});

export default router;
