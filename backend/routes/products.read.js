// routes/products.read.js (M2): GET /api/products and GET /api/products/:id
const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');

const router = express.Router();

// Words the pages can send in ?sort=
const SORTS = {
  newest: { createdAt: -1, _id: -1 },
  rating: { rating: -1, _id: -1 },
  'price-asc': { price: 1, _id: 1 },
  'price-desc': { price: -1, _id: -1 }
};

const first = (v) => (Array.isArray(v) ? v[0] : v); // ?x=1&x=2 becomes 1
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const bad = (res, message) => res.status(400).json({ message });

// GET /api/products?category=&search=&minPrice=&maxPrice=&featured=&sort=&limit=
router.get('/', async (req, res, next) => {
  try {
    const category = first(req.query.category);
    const search = first(req.query.search);
    const minPrice = first(req.query.minPrice);
    const maxPrice = first(req.query.maxPrice);
    const featured = first(req.query.featured);
    const sort = first(req.query.sort);
    const limit = first(req.query.limit);

    const filter = {};

    if (category && category.trim()) {
      filter.category = new RegExp('^' + escapeRegex(category.trim()) + '$', 'i');
    }
    if (search && search.trim()) {
      filter.name = new RegExp(escapeRegex(search.trim()), 'i');
    }

    const price = {};
    if (minPrice !== undefined && minPrice !== '') {
      if (Number.isNaN(Number(minPrice))) return bad(res, 'minPrice must be a number');
      price.$gte = Number(minPrice);
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      if (Number.isNaN(Number(maxPrice))) return bad(res, 'maxPrice must be a number');
      price.$lte = Number(maxPrice);
    }
    if (Object.keys(price).length) filter.price = price;

    if (featured !== undefined && featured !== '') {
      if (featured !== 'true' && featured !== 'false') return bad(res, 'featured must be true or false');
      filter.featured = featured === 'true';
    }

    const sortKey = sort || 'newest';
    if (!SORTS[sortKey]) {
      return bad(res, 'sort must be one of: ' + Object.keys(SORTS).join(', '));
    }

    let query = Product.find(filter).sort(SORTS[sortKey]);
    if (limit !== undefined && limit !== '') {
      const n = Number(limit);
      if (!Number.isInteger(n) || n < 1) return bad(res, 'limit must be a whole number of 1 or more');
      query = query.limit(n);
    }

    res.json(await query); // a plain array
  } catch (err) {
    next(err);
  }
});

// GET /api/products/:id
router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) return bad(res, 'Invalid id');
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    next(err);
  }
});

module.exports = router;