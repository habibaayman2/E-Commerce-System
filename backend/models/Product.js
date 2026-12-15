const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name:        { type: String, required: [true, 'Product name is required'], trim: true },
  description: { type: String, required: [true, 'Description is required'], trim: true },
  price:       { type: Number, required: [true, 'Price is required'], min: [0, 'Price cannot be negative'] },
  category:    { type: String, required: [true, 'Category is required'], trim: true },
  stock:       { type: Number, default: 0 },
  image:       { type: String },
  rating:      { type: Number, min: 0, max: 5 },
  featured:    { type: Boolean, default: false }
}, { timestamps: { createdAt: true, updatedAt: false } });

module.exports = mongoose.model('Product', productSchema);