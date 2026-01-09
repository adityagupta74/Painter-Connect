const express = require('express');
const Consultancy = require('../models/Consultancy');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { sendConsultancyConfirmationEmail } = require('../services/emailService');

const router = express.Router();

// Book Consultancy
router.post('/', auth, async (req, res) => {
  try {
    const { type, scheduledDate, topics, notes } = req.body;
    
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ msg: 'User not found' });
    
    const consultancy = new Consultancy({
      user: req.user.id,
      type,
      scheduledDate,
      topics,
      notes,
      cost: type === 'on-site' ? 500 : 0
    });

    await consultancy.save();

    // Send confirmation email
    try {
      await sendConsultancyConfirmationEmail(user.email, {
        consultancyId: consultancy._id,
        type,
        scheduledDate,
        topics,
        cost: consultancy.cost
      });
    } catch (emailError) {
      console.error('Email sending failed:', emailError);
      // Don't fail the booking if email fails
    }

    res.json(consultancy);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// Get User Consultancies
router.get('/my-consultancies', auth, async (req, res) => {
  try {
    const consultancies = await Consultancy.find({ user: req.user.id })
      .sort({ scheduledDate: -1 });
    res.json(consultancies);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;