const express = require('express');
const WebsiteReview = require('../models/WebsiteReview');

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// GET /api/website-reviews?limit=10
router.get('/', async (req, res, next) => {
  try {
    const parsedLimit = parseInt(req.query.limit, 10);

    let query = WebsiteReview.find()
  .select('-email -__v -seedKey')
  .sort({ createdAt: -1 });

    if (Number.isInteger(parsedLimit) && parsedLimit > 0) {
      query = query.limit(Math.min(parsedLimit, 100));
    }

    const reviews = await query;

    return res.status(200).json(reviews);
  } catch (err) {
    next(err);
  }
});

// POST /api/website-reviews
router.post('/', async (req, res, next) => {
  try {
    const { name, email, rating, comment, avatar } = req.body || {};

    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: 'Name is required' });
    }

    if (!email || !String(email).trim()) {
      return res.status(400).json({ message: 'Email is required' });
    }

    if (!EMAIL_REGEX.test(String(email).trim())) {
      return res.status(400).json({ message: 'Invalid email' });
    }

    if (rating === undefined || rating === null || rating === '') {
      return res.status(400).json({ message: 'Rating is required' });
    }

    const numericRating = Number(rating);

    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ message: 'Rating must be an integer between 1 and 5' });
    }

    if (!comment || !String(comment).trim()) {
      return res.status(400).json({ message: 'Comment is required' });
    }

    // the picture is optional, but if it is sent it must be a small image
    if (avatar && (!String(avatar).startsWith('data:image/') || String(avatar).length > 100000)) {
      return res.status(400).json({ message: 'Profile picture is not valid' });
    }

    const review = await WebsiteReview.create({
      avatar: avatar || undefined,
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      rating: numericRating,
      comment: String(comment).trim()
    });

    return res.status(201).json({
  message: 'Website review submitted successfully',
  review: {
    _id: review._id,
    name: review.name,
    rating: review.rating,
    comment: review.comment,
    avatar: review.avatar,
    verified: review.verified,
    createdAt: review.createdAt
  }
});
  } catch (err) {
    next(err);
  }
});

module.exports = router;