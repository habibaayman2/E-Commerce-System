
const mongoose = require('mongoose');
const reviewSchema = new mongoose.Schema(
  {
    productId: {
      type: String,
      required: [true, 'Product ID is required'],
      trim: true,
      maxlength: [100, 'Product ID is too long'],
      index: true,
    },
    customerName: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
      minlength: [2, 'Customer name must be at least 2 characters'],
      maxlength: [80, 'Customer name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: [254, 'Email cannot exceed 254 characters'],
      default: undefined,
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be between 1 and 5'],
      max: [5, 'Rating must be between 1 and 5'],
      validate: {
        validator: Number.isInteger,
        message: 'Rating must be a whole number between 1 and 5',
      },
    },
    comment: {
      type: String,
      required: [true, 'Review comment is required'],
      trim: true,
      minlength: [3, 'Review must be at least 3 characters'],
      maxlength: [2000, 'Review cannot exceed 2000 characters'],
    },
  },
  { timestamps: true, versionKey: false }
);
reviewSchema.index({ productId: 1, createdAt: -1 });
module.exports = mongoose.model('Review', reviewSchema, 'reviews');
