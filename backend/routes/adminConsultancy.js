const express = require("express");
const router = express.Router();
const Consultancy = require("../models/Consultancy");
const User = require("../models/User");

// GET ALL CONSULTANCIES (ADMIN)
router.get("/all-consultancies", async (req, res) => {
  try {
    const consultancies = await Consultancy.find()
      .populate("user", "name email phone")
      .sort({ createdAt: -1 });

    res.json(consultancies);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;
