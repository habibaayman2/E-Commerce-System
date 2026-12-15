const express = require('express');
const Order = require('../models/Order');

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
    const { customerName, email, phone, address, items, total } = req.body || {};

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
    if (total === undefined || total === null || total === '') {
      return res.status(400).json({ message: 'Total is required' });
    }
    if (typeof total !== 'number' || Number.isNaN(total) || total < 0) {
      return res.status(400).json({ message: 'Total must be a non-negative number' });
    }

    const order = await Order.create({
      customerName,
      email,
      phone,
      address,
      items,
      total,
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
