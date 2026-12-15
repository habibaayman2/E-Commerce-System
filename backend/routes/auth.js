const express = require('express');
const User = require('../models/User');

const router = express.Router();
const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

router.post('/register', async (req, res, next) => {
  try {
    const { fullName, email, password, confirmPassword, acceptedTerms } = req.body;

    if (!fullName || !String(fullName).trim()) {
      return res.status(400).json({ message: 'Full name is required' });
    }
    if (!email || !String(email).trim()) {
      return res.status(400).json({ message: 'Email address is required' });
    }
    if (!password || !strongPasswordRegex.test(String(password))) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters with uppercase, lowercase, and a number'
      });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }
    if (acceptedTerms !== true) {
      return res.status(400).json({ message: 'You must agree to the store terms and privacy policy' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const exists = await User.findOne({ email: normalizedEmail });
    if (exists) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const user = await User.create({
      fullName: String(fullName).trim(),
      email: normalizedEmail,
      password: String(password),
      acceptedTerms: true
    });

    return res.status(201).json({
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      createdAt: user.createdAt
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
