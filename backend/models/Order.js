const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    productId: {
      type: String,
      required: [true, 'Item productId is required'],
    },
    name: {
      type: String,
      required: [true, 'Item name is required'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Item price is required'],
      min: 0,
    },
    quantity: {
      type: Number,
      required: [true, 'Item quantity is required'],
      min: 1,
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema({
  customerName: {
    type: String,
    required: [true, 'Customer name is required'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    trim: true,
  },
  phone: {
    type: String,
    required: [true, 'Phone is required'],
    trim: true,
  },
  address: {
    type: String,
    required: [true, 'Address is required'],
    trim: true,
  },
  items: {
    type: [orderItemSchema],
    required: [true, 'Items are required'],
    validate: {
      validator: (arr) => Array.isArray(arr) && arr.length > 0,
      message: 'Items cannot be empty',
    },
  },
  discountCode: {
    type: String,
    default: '',
    trim: true,
  },
  discountAmount: {
    type: Number,
    default: 0,
    min: 0,
  },
  total: {
    type: Number,
    required: [true, 'Total is required'],
    min: 0,
    validate: {
      validator: function (value) {
        if (!Array.isArray(this.items) || this.items.length === 0) {
          return true;
        }

        const itemsTotal = this.items.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0
        );
        const discount = Number(this.discountAmount) || 0;
        const expectedTotal = Math.max(0, itemsTotal - discount);

        return Math.abs(value - expectedTotal) < 0.01;
      },
      message: 'Total must equal the sum of item prices minus discount',
    },
  },
  status: {
    type: String,
    default: 'pending',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Order', orderSchema, 'orders');
