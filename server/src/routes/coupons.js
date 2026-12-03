import express from 'express';
import { body, validationResult } from 'express-validator';
import Coupon from '../models/Coupon.js';
import { adminAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';

const router = express.Router();

// Public validate
router.post('/validate', asyncHandler(async (req, res) => {
  const { code, subtotal } = req.body;
  if (!code) return res.status(400).json({ message: 'Code required' });
  const coupon = await Coupon.findOne({ code: code.toUpperCase(), active: true });
  if (!coupon) return res.status(404).json({ message: 'Invalid coupon' });
  if (coupon.expiresAt && coupon.expiresAt < new Date()) return res.status(400).json({ message: 'Coupon expired' });
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) return res.status(400).json({ message: 'Coupon usage limit reached' });
  if (subtotal != null && subtotal < (coupon.minOrder || 0)) return res.status(400).json({ message: `Minimum order PKR ${coupon.minOrder}` });
  const discount = coupon.type === 'percent' ? Math.round(Number(subtotal || 0) * (coupon.value / 100)) : Number(coupon.value);
  res.json({ valid: true, code: coupon.code, type: coupon.type, value: coupon.value, discount });
}));

// Admin CRUD
router.get('/', adminAuth, asyncHandler(async (req, res) => {
  res.json(await Coupon.find().sort({ createdAt: -1 }));
}));

router.post('/', adminAuth,
  body('code').notEmpty(),
  body('type').isIn(['percent', 'fixed']),
  body('value').isFloat({ min: 0 }),
  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const c = await Coupon.create({ ...req.body, code: req.body.code.toUpperCase() });
    res.status(201).json(c);
  })
);

router.put('/:id', adminAuth, asyncHandler(async (req, res) => {
  if (req.body.code) req.body.code = req.body.code.toUpperCase();
  const c = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!c) return res.status(404).json({ message: 'Coupon not found' });
  res.json(c);
}));

router.delete('/:id', adminAuth, asyncHandler(async (req, res) => {
  await Coupon.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
}));

export default router;
