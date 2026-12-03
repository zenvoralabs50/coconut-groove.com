import express from 'express';
import { body, validationResult } from 'express-validator';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { adminAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';

const router = express.Router();

router.get('/', asyncHandler(async (req, res) => {
  const filter = req.query.all === 'true' ? {} : { active: true };
  const categories = await Category.find(filter).sort({ order: 1, name: 1 });
  res.json(categories);
}));

router.post('/', adminAuth,
  body('name').notEmpty(),
  body('slug').notEmpty(),
  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const cat = await Category.create(req.body);
    res.status(201).json(cat);
  })
);

router.put('/:id', adminAuth, asyncHandler(async (req, res) => {
  const cat = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!cat) return res.status(404).json({ message: 'Category not found' });
  res.json(cat);
}));

router.delete('/:id', adminAuth, asyncHandler(async (req, res) => {
  const count = await Product.countDocuments({ category: req.params.id });
  if (count > 0) return res.status(400).json({ message: 'Cannot delete category with products. Reassign or delete products first.' });
  const cat = await Category.findByIdAndDelete(req.params.id);
  if (!cat) return res.status(404).json({ message: 'Category not found' });
  res.json({ ok: true });
}));

export default router;
