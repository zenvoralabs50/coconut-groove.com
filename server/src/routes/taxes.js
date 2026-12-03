import express from 'express';
import { body, validationResult } from 'express-validator';
import Tax from '../models/Tax.js';
import { adminAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';

const router = express.Router();

router.get('/active', asyncHandler(async (req, res) => {
  const { orderType } = req.query;
  const q = { active: true };
  if (orderType === 'delivery' || orderType === 'pickup') q.appliesTo = { $in: ['all', orderType] };
  res.json(await Tax.find(q).sort({ createdAt: -1 }));
}));

router.get('/', adminAuth, asyncHandler(async (req, res) => {
  res.json(await Tax.find().sort({ createdAt: -1 }));
}));

router.post('/', adminAuth,
  body('name').notEmpty(),
  body('type').isIn(['percent', 'fixed']),
  body('value').isFloat({ min: 0 }),
  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    res.status(201).json(await Tax.create(req.body));
  })
);

router.put('/:id', adminAuth, asyncHandler(async (req, res) => {
  const t = await Tax.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!t) return res.status(404).json({ message: 'Tax not found' });
  res.json(t);
}));

router.delete('/:id', adminAuth, asyncHandler(async (req, res) => {
  await Tax.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
}));

export default router;
