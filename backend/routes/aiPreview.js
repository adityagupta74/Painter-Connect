const express = require("express");
const multer = require("multer");
const axios = require("axios");
const auth = require("../middleware/auth");

const router = express.Router();

// Multer setup for image upload
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("Only image files allowed"), false);
  },
});

// POST /api/ai-preview/preview
router.post('/preview', upload.single('image'), async (req, res) => {
  try {
    console.log('File:', req.file);
    console.log('Colors:', req.body.colors);
    if (!req.file) return res.status(400).json({ msg: 'No image uploaded' });

    const imageBase64 = req.file.buffer.toString('base64');
    const selectedColors = JSON.parse(req.body.colors || '[]');
    
    res.json({
      previewUrl: `data:image/jpeg;base64,${imageBase64}`,
      processedColors: selectedColors,
      confidence: 0.95
    });
  } catch (err) {
    console.error('Error in /preview:', err);
    res.status(500).json({ msg: 'AI processing error' });
  }
});


router.get("/colors", (req, res) => {
  const colorPalette = [
    { name: "Classic White", hex: "#FFFFFF" },
    { name: "Warm Beige", hex: "#F5F5DC" },
    { name: "Sky Blue", hex: "#87CEEB" },
    { name: "Sage Green", hex: "#9CAF88" },
    { name: "Sunset Orange", hex: "#FF8C69" },
    { name: "Lavender", hex: "#E6E6FA" },
    { name: "Charcoal Gray", hex: "#36454F" },
    { name: "Coral Pink", hex: "#FF7F7F" },
  ];
  res.json(colorPalette);
});

module.exports = router;
