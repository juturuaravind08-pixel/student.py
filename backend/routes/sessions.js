const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const Session = require('../models/Session');
const User = require('../models/User');

const router = express.Router();

// Get sessions for current user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const query = req.user.role === 'student'
      ? { student: req.user._id }
      : { tutor: req.user._id };

    const sessions = await Session.find(query)
      .populate('student', 'name email')
      .populate('tutor', 'name email subjects');

    res.json(sessions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not load sessions.' });
  }
});

// Book a session with a tutor
router.post('/book', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'Only students can book sessions.' });
    }

    const { tutorId, subject, date, time } = req.body;
    if (!tutorId || !subject || !date || !time) {
      return res.status(400).json({ message: 'Please provide tutor, subject, date, and time.' });
    }

    const tutor = await User.findById(tutorId);
    if (!tutor || tutor.role !== 'tutor') {
      return res.status(404).json({ message: 'Tutor not found.' });
    }

    const session = new Session({
      student: req.user._id,
      tutor: tutor._id,
      subject,
      date,
      time,
      status: 'confirmed',
    });

    await session.save();
    res.status(201).json(session);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not book session.' });
  }
});

module.exports = router;
