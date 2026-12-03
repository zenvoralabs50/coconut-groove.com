import express from 'express';
import Order from '../models/Order.js';
import { adminAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';

const router = express.Router();

router.get('/', adminAuth, asyncHandler(async (req, res) => {
  const [totalOrders, pendingOrders, completedOrders, cancelledOrders, revenueAgg, customersAgg, topProducts, recentOrders] = await Promise.all([
    Order.countDocuments(),
    Order.countDocuments({ status: { $in: ['received', 'confirmed', 'preparing', 'ready', 'out_for_delivery'] } }),
    Order.countDocuments({ status: 'delivered' }),
    Order.countDocuments({ status: 'cancelled' }),
    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]),
    Order.aggregate([{ $group: { _id: '$customer.phone' } }, { $count: 'n' }]),
    Order.aggregate([
      { $unwind: '$items' },
      { $group: { _id: '$items.name', qty: { $sum: '$items.quantity' }, revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } } } },
      { $sort: { qty: -1 } },
      { $limit: 5 }
    ]),
    Order.find().sort({ createdAt: -1 }).limit(8)
  ]);

  const since = new Date(); since.setDate(since.getDate() - 6); since.setHours(0,0,0,0);
  const byDay = await Order.aggregate([
    { $match: { createdAt: { $gte: since }, status: { $ne: 'cancelled' } } },
    { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, total: { $sum: '$total' }, orders: { $sum: 1 } } },
    { $sort: { _id: 1 } }
  ]);

  res.json({
    totalSales: revenueAgg[0]?.total || 0,
    totalOrders,
    pendingOrders,
    completedOrders,
    cancelledOrders,
    totalCustomers: customersAgg[0]?.n || 0,
    topProducts,
    recentOrders,
    revenueByDay: byDay
  });
}));

export default router;
