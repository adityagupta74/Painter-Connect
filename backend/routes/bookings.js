const express = require("express");
const Booking = require("../models/Booking");
const Painter = require("../models/Painter");
const User = require("../models/User");
const auth = require("../middleware/auth");
const { sendOrderConfirmationEmail } = require("../services/emailService");

const router = express.Router();

// Create Booking

// 🔹 GET ALL BOOKINGS (ADMIN)
router.get("/", async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("user", "name email phone")
      .populate("painter", "name phone")
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

router.post("/", auth, async (req, res) => {
  try {
    const {
      painterId,
      propertyType,
      servicePackage,
      area,
      address,
      scheduledDate,
      specialRequirements,
    } = req.body;

    const painter = await Painter.findById(painterId);
    if (!painter) return res.status(404).json({ msg: "Painter not found" });

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ msg: "User not found" });

    const estimatedCost = painter.pricing[servicePackage] * area;

    const booking = new Booking({
      user: req.user.id,
      painter: painterId,
      propertyType,
      servicePackage,
      area,
      address,
      scheduledDate,
      estimatedCost,
      specialRequirements,
    });

    await booking.save();

    // Send confirmation email
    try {
      await sendOrderConfirmationEmail(user.email, {
        bookingId: booking._id,
        painterName: painter.name,
        servicePackage:
          servicePackage.charAt(0).toUpperCase() + servicePackage.slice(1),
        propertyType,
        area,
        estimatedCost,
        scheduledDate,
        address,
      });
    } catch (emailError) {
      console.error("Email sending failed:", emailError);
      // Don't fail the booking if email fails
    }

    res.json(booking);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

// Get User Bookings
router.get("/my-bookings", auth, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id })
      .populate("painter", "name phone rating")
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

// Update Booking Status (Painter)
router.put("/:id/status", auth, async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) return res.status(404).json({ msg: "Booking not found" });

    booking.status = status;
    await booking.save();

    res.json(booking);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

// 🔹 UPDATE BOOKING STATUS (ADMIN)
router.put("/:id/admin-status", auth, async (req, res) => {
  try {
    const { status } = req.body;

    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ msg: "Booking not found" });

    booking.status = status;
    await booking.save();

    res.json({ msg: "Booking status updated", booking });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;
