import express from 'express';
import { body, validationResult } from 'express-validator';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Order from '../models/Order.js';
import { adminAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';

const router = express.Router();

// Public list with filters
router.get('/', asyncHandler(async (req, res) => {
  const { category, search, minPrice, maxPrice, popular, newArrival, available, sort, limit } = req.query;
  const q = {};
  if (available !== 'all') q.available = true;
  if (popular === 'true') q.popular = true;
  if (newArrival === 'true') q.newArrival = true;
  if (category) {
    if (category.match(/^[0-9a-fA-F]{24}$/)) q.category = category;
    else {
      const cat = await Category.findOne({ slug: category });
      if (cat) q.category = cat._id; else return res.json([]);
    }
  }
  if (search) q.$text = { $search: search };
  if (minPrice || maxPrice) {
    q.price = {};
    if (minPrice) q.price.$gte = Number(minPrice);
    if (maxPrice) q.price.$lte = Number(maxPrice);
  }

  if (sort === 'most_ordered') {
    const lim = Math.max(1, Number(limit) || 6);
    const top = await Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $unwind: '$items' },
      { $match: { 'items.product': { $ne: null } } },
      { $group: { _id: '$items.product', qty: { $sum: '$items.quantity' } } },
      { $sort: { qty: -1 } },
      { $limit: lim }
    ]);
    const ids = top.map(t => t._id);
    let items = await Product.find({ ...q, _id: { $in: ids } }).populate('category', 'name slug');
    const rank = new Map(ids.map((id, i) => [String(id), i]));
    items.sort((a, b) => (rank.get(String(a._id)) ?? 999) - (rank.get(String(b._id)) ?? 999));
    if (items.length < lim) {
      const extra = await Product.find({ ...q, _id: { $nin: ids } })
        .sort({ popular: -1, createdAt: -1 })
        .limit(lim - items.length)
        .populate('category', 'name slug');
      items = items.concat(extra);
    }
    return res.json(items.slice(0, lim));
  }

  let cursor = Product.find(q).populate('category', 'name slug');
  if (sort === 'price_asc') cursor = cursor.sort({ price: 1 });
  else if (sort === 'price_desc') cursor = cursor.sort({ price: -1 });
  else cursor = cursor.sort({ createdAt: -1 });
  if (limit) cursor = cursor.limit(Number(limit));
  const items = await cursor;
  res.json(items);
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const item = await Product.findById(req.params.id).populate('category', 'name slug');
  if (!item) return res.status(404).json({ message: 'Product not found' });
  res.json(item);
}));

router.get('/:id/related', asyncHandler(async (req, res) => {
  const item = await Product.findById(req.params.id);
  if (!item) return res.status(404).json({ message: 'Product not found' });
  const related = await Product.find({ category: item.category, _id: { $ne: item._id }, available: true }).limit(4).populate('category', 'name slug');
  res.json(related);
}));

// Admin
router.post('/', adminAuth,
  body('name').notEmpty(),
  body('price').isFloat({ min: 0 }),
  body('category').notEmpty(),
  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const product = await Product.create(req.body);
    const populated = await product.populate('category', 'name slug');
    res.status(201).json(populated);
  })
);

router.put('/:id', adminAuth, asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('category', 'name slug');
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
}));

router.delete('/:id', adminAuth, asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json({ ok: true });
}));

export default router;
