// const express = require('express');
// const User = require('../models/user');
const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/user');
const router = express.Router();
const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !String(email).trim()) {
      return res.status(400).json({ message: 'Email address is required' });
    }

    if (!password) {
      return res.status(400).json({ message: 'Password is required' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isPasswordValid = await bcrypt.compare(
      String(password),
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    return res.status(200).json({
      message: 'Login successful',
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        avatar: user.avatar
      }
    });
  } catch (err) {
    next(err);
  }
});

router.post('/register', async (req, res, next) => {
  try {
    const { fullName, email, password, confirmPassword, acceptedTerms, avatar } = req.body;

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

    // the picture is optional, but if it is sent it must be a small image
    if (avatar && (!String(avatar).startsWith('data:image/') || avatar.length > 100000)) {
      return res.status(400).json({ message: 'Profile picture is not valid' });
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
      avatar: avatar || '',
      acceptedTerms: true
    });
    console.log("Saved avatar:", !!user.avatar);
    return res.status(201).json({
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      avatar: user.avatar,
      createdAt: user.createdAt
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;