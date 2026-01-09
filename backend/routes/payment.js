const express = require('express');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const auth = require('../middleware/auth');
const User = require('../models/User');
const { sendOrderConfirmationEmail } = require('../services/emailService');

const router = express.Router();

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Create order
router.post('/create-order', auth, async (req, res) => {
  try {
    const { amount, currency = 'INR', cartItems } = req.body;
    
    const options = {
      amount: amount * 100, // amount in paise
      currency,
      receipt: `receipt_${Date.now()}`,
      notes: {
        userId: req.user.id,
        cartItems: JSON.stringify(cartItems)
      }
    };

    const order = await razorpay.orders.create(options);
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Verify payment
router.post('/verify-payment', auth, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, cartItems } = req.body;
    
    const sign = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(sign.toString())
      .digest('hex');

    if (razorpay_signature === expectedSign) {
      // Payment verified successfully
      const user = await User.findById(req.user.id);
      
      // Send confirmation email for cart items
      if (cartItems && cartItems.length > 0) {
        try {
          const totalAmount = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
          
          await sendOrderConfirmationEmail(user.email, {
            bookingId: razorpay_payment_id,
            painterName: 'Multiple Services',
            servicePackage: 'Cart Purchase',
            propertyType: 'Various',
            area: cartItems.length,
            estimatedCost: totalAmount,
            scheduledDate: new Date(),
            address: user.address || { street: 'N/A', city: 'N/A', state: 'N/A', pincode: 'N/A' }
          });
        } catch (emailError) {
          console.error('Email sending failed:', emailError);
        }
      }
      
      res.json({ success: true, message: 'Payment verified successfully' });
    } else {
      res.status(400).json({ success: false, message: 'Invalid signature' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;