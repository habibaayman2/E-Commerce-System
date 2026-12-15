const express = require('express');
const Contact = require('../models/Contact');

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/', async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body || {};

    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: 'Name is required' });
    }

    if (!email || !String(email).trim()) {
      return res.status(400).json({ message: 'Email is required' });
    }

    if (!EMAIL_REGEX.test(String(email).trim())) {
      return res.status(400).json({ message: 'Invalid email' });
    }

    if (!subject || !String(subject).trim()) {
      return res.status(400).json({ message: 'Subject is required' });
    }

    if (!message || !String(message).trim()) {
      return res.status(400).json({ message: 'Message is required' });
    }

    const contact = await Contact.create({
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      subject: String(subject).trim(),
      message: String(message).trim()
    });

    return res.status(201).json({
      message: 'Contact message submitted successfully',
      contact
    });

  } catch (err) {
    next(err);
  }
});

module.exports = router;