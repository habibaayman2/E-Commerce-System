const mongoose = require('mongoose');

const websiteReviewSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: 2,
    maxlength: 80
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email']
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: 1,
    max: 5
  },
  comment: {
    type: String,
    required: [true, 'Comment is required'],
    trim: true,
    minlength: 10,
    maxlength: 2000
  },
  avatar: {
    type: String,
    trim: true
  },
  verified: {
    type: Boolean,
    default: true
  },
  seedKey: {
  type: String,
  unique: true,
  sparse: true
}
}, { timestamps: true });

module.exports = mongoose.model('WebsiteReview', websiteReviewSchema);
