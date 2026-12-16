const express = require('express');
const Order = require('../models/Order');

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ALLOWED_DISCOUNT_CODES = {
  SAVE10: { type: 'percent', value: 0.10, label: '10% off' },
  TECH20: { type: 'fixed', value: 20, label: '$20 off' },
  FREESHIP: { type: 'freeship', value: 0, label: 'Free shipping' },
};

function computeSubtotalFromItems(items, fallbackSubtotal) {
  if (Array.isArray(items) && items.length > 0) {
    return items.reduce((sum, item) => {
      const price = Number(item.price) || 0;
      const qty = Number(item.quantity ?? item.qty) || 0;
      return sum + Math.max(0, price) * Math.max(0, qty);
    }, 0);
  }
  const num = Number(fallbackSubtotal);
  return !Number.isNaN(num) && num > 0 ? num : 0;
}

function evaluateDiscountCode(rawCode, subtotal) {
  const normalized = rawCode ? String(rawCode).trim().toUpperCase() : '';
  if (!normalized) {
    return {
      valid: true,
      code: '',
      discountAmount: 0,
      freeShipping: false,
      label: '',
      message: '',
    };
  }

  const rule = ALLOWED_DISCOUNT_CODES[normalized];
  if (!rule) {
    return {
      valid: false,
      code: normalized,
      discountAmount: 0,
      freeShipping: false,
      label: '',
      message: 'This discount code is not allowed or invalid.',
    };
  }

  let discountAmount = 0;
  let freeShipping = false;

  if (rule.type === 'percent') {
    discountAmount = Math.min(subtotal * rule.value, subtotal);
  } else if (rule.type === 'fixed') {
    discountAmount = Math.min(rule.value, subtotal);
  } else if (rule.type === 'freeship') {
    discountAmount = 0;
    freeShipping = true;
  }

  return {
    valid: true,
    code: normalized,
    discountAmount: Number(discountAmount.toFixed(2)),
    freeShipping,
    label: rule.label,
    message: `Applied ${normalized} (${rule.label}).`,
  };
}

// POST /api/orders/validate-discount
router.post('/validate-discount', (req, res) => {
  const { code, items, subtotal } = req.body || {};
  const computedSubtotal = computeSubtotalFromItems(items, subtotal);
  const result = evaluateDiscountCode(code, computedSubtotal);

  if (!result.valid) {
    return res.status(400).json({
      valid: false,
      code: result.code,
      discountAmount: 0,
      freeShipping: false,
      message: result.message,
    });
  }

  return res.json({
    valid: true,
    code: result.code,
    discountAmount: result.discountAmount,
    freeShipping: result.freeShipping,
    label: result.label,
    message: result.message,
  });
});

// GET /api/orders -> all orders, newest first
router.get('/', async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/orders -> create a new order
router.post('/', async (req, res) => {
  try {
    const {
      customerName,
      email,
      phone,
      address,
      items,
      discountCode,
    } = req.body || {};

    if (!customerName || !String(customerName).trim()) {
      return res.status(400).json({ message: 'Customer name is required' });
    }
    if (!email || !String(email).trim()) {
      return res.status(400).json({ message: 'Email is required' });
    }
    if (!EMAIL_REGEX.test(String(email).trim())) {
      return res.status(400).json({ message: 'Email is invalid' });
    }
    if (!phone || !String(phone).trim()) {
      return res.status(400).json({ message: 'Phone is required' });
    }
    if (!address || !String(address).trim()) {
      return res.status(400).json({ message: 'Address is required' });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Items cannot be empty' });
    }

    const itemsTotal = items.reduce(
      (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0),
      0
    );

    const codeCheck = evaluateDiscountCode(discountCode, itemsTotal);
    if (!codeCheck.valid) {
      return res.status(400).json({ message: codeCheck.message });
    }

    const finalDiscountAmount = codeCheck.discountAmount;
    const finalTotal = Number(Math.max(0, itemsTotal - finalDiscountAmount).toFixed(2));

    const order = await Order.create({
      customerName,
      email,
      phone,
      address,
      items,
      discountCode: codeCheck.code,
      discountAmount: finalDiscountAmount,
      total: finalTotal,
    });

    res.status(201).json(order);
  } catch (err) {
    if (err.name === 'ValidationError') {
      const first = Object.values(err.errors)[0];
      return res.status(400).json({ message: first.message });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
