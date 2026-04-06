const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const User = require('../models/User');

const router = express.Router();

// Get tutor list by subject and availability
router.get('/', async (req, res) => {
  try {
    const { subject, availability } = req.query;
    const query = { role: 'tutor' };

    if (subject) {
      query.subjects = { $in: [subject] };
    }
    if (availability) {
      query.availability = { $in: [availability] };
    }

    const tutors = await User.find(query).select('-password');
    res.json(tutors);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to fetch tutors.' });
  }
});

// Submit rating and feedback for a tutor
router.post('/:id/feedback', authMiddleware, async (req, res) => {
  try {
    const tutorId = req.params.id;
    const { rating, comment } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Please provide a rating between 1 and 5.' });
    }

    const tutor = await User.findById(tutorId);
    if (!tutor || tutor.role !== 'tutor') {
      return res.status(404).json({ message: 'Tutor not found.' });
    }

    tutor.feedback.push({ studentId: req.user._id, rating, comment });
    const totalRating = tutor.feedback.reduce((sum, item) => sum + item.rating, 0);
    tutor.rating = totalRating / tutor.feedback.length;
    await tutor.save();

    res.json(tutor);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not submit feedback.' });
  }
});

module.exports = router;
