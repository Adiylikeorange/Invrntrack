const express = require('express');
const router = express.Router();
const InventoryItem = require('../models/InventoryItem');
const ActivityLog = require('../models/ActivityLog');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// GET /api/dashboard/stats
router.get('/stats', protect, async (req, res) => {
  try {
    const totalItems = await InventoryItem.countDocuments();
    const totalQuantity = await InventoryItem.aggregate([
      { $group: { _id: null, total: { $sum: '$quantity' } } },
    ]);
    const outOfStock = await InventoryItem.countDocuments({ quantity: 0 });
    const lowStock = await InventoryItem.countDocuments({
      $expr: { $and: [{ $gt: ['$quantity', 0] }, { $lte: ['$quantity', '$minStockLevel'] }] },
    });
    const inStock = await InventoryItem.countDocuments({
      $expr: { $gt: ['$quantity', '$minStockLevel'] },
    });

    const totalUsers = await User.countDocuments({ isGuest: false });

    res.json({
      totalItems,
      totalQuantity: totalQuantity[0]?.total || 0,
      outOfStock,
      lowStock,
      inStock,
      totalUsers,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/dashboard/category-stats
router.get('/category-stats', protect, async (req, res) => {
  try {
    const stats = await InventoryItem.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' },
        },
      },
      { $sort: { count: -1 } },
    ]);
    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/dashboard/recent-items
router.get('/recent-items', protect, async (req, res) => {
  try {
    const items = await InventoryItem.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('addedBy', 'name');
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/dashboard/monthly-stats
router.get('/monthly-stats', protect, async (req, res) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const stats = await InventoryItem.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            month: { $month: '$createdAt' },
            year: { $year: '$createdAt' },
          },
          count: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const formatted = stats.map((s) => ({
      month: months[s._id.month - 1],
      items: s.count,
      quantity: s.totalQuantity,
    }));

    res.json(formatted);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
