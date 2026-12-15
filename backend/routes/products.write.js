const express = require('express');
const Product = require('../models/Product'); // created by Member 2

const router = express.Router();

const isValidId = (id) => /^[0-9a-fA-F]{24}$/.test(id);

const REQUIRED_FIELDS = ['name', 'description', 'price', 'category'];
const ALLOWED_FIELDS = [
  'name',
  'description',
  'price',
  'category',
  'stock',
  'image',
  'rating',
  'featured',
];

function pickAllowed(body) {
  const data = {};
  for (const key of ALLOWED_FIELDS) {
    if (body[key] !== undefined) data[key] = body[key];
  }
  for (const key of ['stock', 'rating', 'image']) {
    if (data[key] === '' || data[key] === null) delete data[key];
  }
  return data;
}

function validateProduct(data, isCreate) {
  if (isCreate) {
    for (const field of REQUIRED_FIELDS) {
      const value = data[field];
      if (value === undefined || value === null || String(value).trim() === '') {
        return `${field} is required`;
      }
    }
  } else {
    if (Object.keys(data).length === 0) {
      return 'No valid fields provided to update';
    }
    for (const field of REQUIRED_FIELDS) {
      if (data[field] !== undefined && String(data[field]).trim() === '') {
        return `${field} cannot be empty`;
      }
    }
  }

  if (data.price !== undefined) {
    if (data.price === '' || isNaN(Number(data.price)) || Number(data.price) < 0) {
      return 'price must be a number greater than or equal to 0';
    }
    data.price = Number(data.price);
  }

  if (data.stock !== undefined) {
    if (data.stock === '' || isNaN(Number(data.stock)) || Number(data.stock) < 0) {
      return 'stock must be a number greater than or equal to 0';
    }
    data.stock = Number(data.stock);
  }

  if (data.rating !== undefined) {
    if (
      data.rating === '' ||
      isNaN(Number(data.rating)) ||
      Number(data.rating) < 0 ||
      Number(data.rating) > 5
    ) {
      return 'rating must be a number between 0 and 5';
    }
    data.rating = Number(data.rating);
  }

  if (data.featured !== undefined && typeof data.featured !== 'boolean') {
    if (data.featured === 'true') data.featured = true;
    else if (data.featured === 'false') data.featured = false;
    else return 'featured must be true or false';
  }

  // Trim string fields
  for (const field of ['name', 'description', 'category', 'image']) {
    if (typeof data[field] === 'string') data[field] = data[field].trim();
  }

  return null;
}

router.post('/', async (req, res, next) => {
  try {
    const data = pickAllowed(req.body || {});
    const error = validateProduct(data, true);
    if (error) return res.status(400).json({ message: error });

    const product = await Product.create(data);
    res.status(201).json(product);
  } catch (err) {
    next(err); 
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ message: 'Invalid id' });
    }

    const data = pickAllowed(req.body || {});
    const error = validateProduct(data, false);
    if (error) return res.status(400).json({ message: error });

    const updated = await Product.findByIdAndUpdate(id, data, {
      new: true, // return the updated document
      runValidators: true, // apply schema rules (min, max, ...)
    });

    if (!updated) return res.status(404).json({ message: 'Product not found' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ message: 'Invalid id' });
    }

    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Product not found' });

    res.json({ message: 'Deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;