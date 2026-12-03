import express from 'express';
import Order from '../models/Order.js';
import { adminAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';

const router = express.Router();

router.get('/', adminAuth, asyncHandler(async (req, res) => {
  // Derive customers from orders (no separate registration flow required by spec)
  const agg = await Order.aggregate([
    { $sort: { createdAt: -1 } },
    { $group: {
      _id: '$customer.phone',
      name: { $first: '$customer.name' },
      phone: { $first: '$customer.phone' },
      email: { $first: '$customer.email' },
      address: { $first: '$customer.address' },
      orders: { $sum: 1 },
      totalSpent: { $sum: '$total' },
      lastOrder: { $first: '$createdAt' }
    }},
    { $sort: { lastOrder: -1 } }
  ]);
  res.json(agg);
}));

router.get('/:phone/orders', adminAuth, asyncHandler(async (req, res) => {
  const orders = await Order.find({ 'customer.phone': req.params.phone }).sort({ createdAt: -1 });
  res.json(orders);
}));

export default router;
