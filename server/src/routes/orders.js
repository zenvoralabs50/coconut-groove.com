import express from 'express';
import { body, validationResult } from 'express-validator';
import Order from '../models/Order.js';
import Coupon from '../models/Coupon.js';
import Tax from '../models/Tax.js';
import { adminAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';
import { sendWhatsAppNotification, orderConfirmationMessage } from '../utils/whatsapp.js';

const router = express.Router();

function makeOrderNumber() {
  const d = new Date();
  const y = String(d.getFullYear()).slice(-2);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `CG${y}${m}${day}-${rand}`;
}

async function computeTotals(items, deliveryCharge = 0, couponCode = '', orderType = 'delivery') {
  const subtotal = items.reduce((s, i) => s + Number(i.price) * Number(i.quantity), 0);
  let discount = 0;
  let appliedCode = '';
  if (couponCode) {
    const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), active: true });
    if (coupon) {
      const notExpired = !coupon.expiresAt || coupon.expiresAt > new Date();
      const underLimit = !coupon.usageLimit || coupon.usedCount < coupon.usageLimit;
      if (notExpired && underLimit && subtotal >= (coupon.minOrder || 0)) {
        discount = coupon.type === 'percent' ? Math.round(subtotal * (coupon.value / 100)) : Number(coupon.value);
        discount = Math.min(discount, subtotal);
        appliedCode = coupon.code;
      }
    }
  }
  const taxableBase = Math.max(0, subtotal + Number(deliveryCharge || 0) - discount);
  const activeTaxes = await Tax.find({ active: true, appliesTo: { $in: ['all', orderType] } });
  const taxes = activeTaxes.map(t => {
    const amount = t.type === 'percent' ? Math.round(taxableBase * (Number(t.value) / 100)) : Math.round(Number(t.value) || 0);
    return { name: t.name, type: t.type, value: t.value, amount };
  });
  const taxAmount = taxes.reduce((s, t) => s + t.amount, 0);
  const total = Math.max(0, taxableBase + taxAmount);
  return { subtotal, discount, total, couponCode: appliedCode, taxAmount, taxes };
}

// Create order (public)
router.post('/',
  body('customer.name').notEmpty(),
  body('customer.phone').notEmpty(),
  body('orderType').isIn(['delivery', 'pickup']),
  body('paymentMethod').isIn(['cod', 'bank', 'online']),
  body('items').isArray({ min: 1 }),
  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: 'Invalid order', errors: errors.array() });
    const { customer, orderType, paymentMethod, items, couponCode } = req.body;
    const deliveryCharge = orderType === 'delivery' ? 200 : 0;
    const totals = await computeTotals(items, deliveryCharge, couponCode, orderType);
    const order = await Order.create({
      orderNumber: makeOrderNumber(),
      customer,
      orderType,
      paymentMethod,
      items,
      deliveryCharge,
      ...totals,
      estimatedDelivery: orderType === 'delivery' ? '45–60 minutes' : '20–30 minutes'
    });
    if (totals.couponCode) {
      await Coupon.updateOne({ code: totals.couponCode }, { $inc: { usedCount: 1 } });
    }
    // Attempt WhatsApp notification (safe no-op if not configured)
    sendWhatsAppNotification(customer.phone, orderConfirmationMessage(order)).catch(() => {});
    res.status(201).json(order);
  })
);

// Track order (public)
router.get('/track', asyncHandler(async (req, res) => {
  const { orderNumber, phone } = req.query;
  if (!orderNumber || !phone) return res.status(400).json({ message: 'orderNumber and phone are required' });
  const order = await Order.findOne({ orderNumber: orderNumber.trim().toUpperCase(), 'customer.phone': phone.trim() });
  if (!order) return res.status(404).json({ message: 'Order not found. Check your order number and phone number.' });
  res.json(order);
}));

// Admin: list all
router.get('/', adminAuth, asyncHandler(async (req, res) => {
  const { status, limit } = req.query;
  const q = status ? { status } : {};
  let cursor = Order.find(q).sort({ createdAt: -1 });
  if (limit) cursor = cursor.limit(Number(limit));
  res.json(await cursor);
}));

router.get('/:id', adminAuth, asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  res.json(order);
}));

router.patch('/:id/status', adminAuth,
  body('status').isIn(['received','confirmed','preparing','ready','out_for_delivery','delivered','cancelled']),
  asyncHandler(async (req, res) => {
    const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  })
);

export default router;
