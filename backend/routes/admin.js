const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Painter = require('../models/Painter');
const Booking = require('../models/Booking');
const Consultancy = require('../models/Consultancy');
const auth = require('../middleware/auth');

// Admin middleware
const adminAuth = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Admin only.' });
  }
  next();
};

// Get all pending painters
router.get('/pending-painters', auth, adminAuth, async (req, res) => {
  try {
    const painters = await Painter.find({ isApproved: false });
    res.json(painters);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Approve painter
router.put('/approve-painter/:id', auth, adminAuth, async (req, res) => {
  try {
    const painter = await Painter.findByIdAndUpdate(
      req.params.id,
      { isApproved: true },
      { new: true }
    );
    res.json(painter);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Reject painter
router.delete('/reject-painter/:id', auth, adminAuth, async (req, res) => {
  try {
    await Painter.findByIdAndDelete(req.params.id);
    res.json({ message: 'Painter rejected and removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get dashboard stats
router.get('/stats', auth, adminAuth, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalPainters = await Painter.countDocuments({ isApproved: true });
    const pendingPainters = await Painter.countDocuments({ isApproved: false });
    const totalBookings = await Booking.countDocuments();
    const totalConsultancies = await Consultancy.countDocuments();

    res.json({
      totalUsers,
      totalPainters,
      pendingPainters,
      totalBookings,
      totalConsultancies
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;