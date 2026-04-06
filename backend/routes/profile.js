const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const User = require('../models/User');

const router = express.Router();

// Get current user profile
router.get('/', authMiddleware, async (req, res) => {
  res.json(req.user);
});

// Update profile information
router.put('/', authMiddleware, async (req, res) => {
  try {
    const updates = {
      name: req.body.name || req.user.name,
      subjects: req.body.subjects || req.user.subjects,
      availability: req.body.availability || req.user.availability,
    };

    const updatedUser = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select('-password');
    res.json(updatedUser);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not update profile.' });
  }
});

module.exports = router;
