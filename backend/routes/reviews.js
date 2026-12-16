
const express = require('express');
const mongoose = require('mongoose');
const Review = require('../models/Review');
const requireAuth = require('../middleware/requireAuth');
const router = express.Router();
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REVIEW_FIELDS = ['customerName', 'email', 'rating', 'comment'];
function validateReviewInput(body, partial = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'Request body must be a JSON object';
  }
  const data = {};
  REVIEW_FIELDS.forEach((field) => {
    if (body[field] !== undefined) data[field] = body[field];
  });
  if (partial && Object.keys(data).length === 0) {
    return 'Provide at least one review field to update';
  }
  if (!partial) {
    for (const field of ['customerName', 'rating', 'comment']) {
      if (data[field] === undefined || data[field] === null || data[field] === '') {
        return `${field} is required`;
      }
    }
  }

  if (data.customerName !== undefined) {
    if (typeof data.customerName !== 'string' || data.customerName.trim().length < 2 || data.customerName.trim().length > 80) {
      return 'Customer name must be between 2 and 80 characters';
    }
    data.customerName = data.customerName.trim();
  }
  if (data.email !== undefined) {
    if (data.email === null || data.email === '') {
      delete data.email;
    } else if (typeof data.email !== 'string' || data.email.length > 254 || !EMAIL_REGEX.test(data.email.trim())) {
      return 'Email is invalid';
    } else {
      data.email = data.email.trim().toLowerCase();
    }
  }
  if (data.rating !== undefined) {
    const rating = Number(data.rating);
    if (data.rating === '' || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      return 'Rating must be a whole number between 1 and 5';
    }
    data.rating = rating;
  }
  if (data.comment !== undefined) {
    if (typeof data.comment !== 'string' || data.comment.trim().length < 3 || data.comment.trim().length > 2000) {
      return 'Review must be between 3 and 2000 characters';
    }
    data.comment = data.comment.trim();
  }

  return data;
}

// Never send the reviewer's email back to the browser.
function publicReview(doc) {
  const obj = doc.toObject();
  delete obj.email;
  return obj;
}

function validMongoId(id) {
  return mongoose.isValidObjectId(id);
}

function handleError(err, res, next) {
  if (err.name === 'ValidationError') {
    const firstError = Object.values(err.errors)[0];
    return res.status(400).json({ message: firstError.message });
  }
  return next(err);
}

router.get('/products/:productId/reviews', async (req, res, next) => {
  try {
    const productId = String(req.params.productId || '').trim();
    if (!productId || productId.length > 100) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
    const filter = { productId };
    const [reviews, total, summary] = await Promise.all([
      Review.find(filter).select('-email').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Review.countDocuments(filter),
      Review.aggregate([
        { $match: { productId } },
        { $group: { _id: null, averageRating: { $avg: '$rating' }, totalReviews: { $sum: 1 } } },
      ]),
    ]);
    const stats = summary[0] || { averageRating: 0, totalReviews: 0 };
    return res.json({
      productId,
      reviews,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      summary: {
        averageRating: Number(stats.averageRating.toFixed(2)),
        totalReviews: stats.totalReviews,
      },
    });
  } catch (err) {
    return next(err);
  }
});
router.post('/products/:productId/reviews', requireAuth, async (req, res, next) => {
  try {
    const productId = String(req.params.productId || '').trim();
    if (!productId || productId.length > 100) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }
    const data = validateReviewInput(req.body);
    if (typeof data === 'string') return res.status(400).json({ message: data });

    data.customerName = req.user.fullName;
    data.email = req.user.email;

    const review = await Review.create({ ...data, productId });
    return res.status(201).json({ message: 'Review created successfully', review: publicReview(review) });
  } catch (err) {
    return handleError(err, res, next);
  }
});
// GET /api/reviews/:id
router.get('/reviews/:id', async (req, res, next) => {
  try {
    if (!validMongoId(req.params.id)) return res.status(400).json({ message: 'Invalid review ID' });
    const review = await Review.findById(req.params.id).select('-email');
    if (!review)
       return res.status(404).json({ message: 'Review not found' });
    return res.json(review);
  } catch (err) {
    return next(err);
  }
});
// PUT /api/reviews/:id
router.put('/reviews/:id', async (req, res, next) => {
  try {
    if (!validMongoId(req.params.id))
       return res.status(400).json({ message: 'Invalid review ID' });
    const data = validateReviewInput(req.body, true);
    if (typeof data === 'string')
       return res.status(400).json({ message: data });
    const review = await Review.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });
    if (!review)
       return res.status(404).json({ message: 'Review not found' });
    return res.json({ message: 'Review updated successfully', review: publicReview(review) });
  } catch (err) {
    return handleError(err, res, next);
  }
});
// DELETE /api/reviews/:id
router.delete('/reviews/:id', async (req, res, next) => {
  try {
    if (!validMongoId(req.params.id)) return res.status(400).json({ message: 'Invalid review ID' });
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) 
      return res.status(404).json({ message: 'Review not found' });
    return res.json({ message: 'Review deleted successfully' });
  } catch (err) {
    return next(err);
  }
});
module.exports = router;
