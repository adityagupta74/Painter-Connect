const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const sendOrderConfirmationEmail = async (userEmail, orderDetails) => {
  const { bookingId, painterName, servicePackage, propertyType, area, estimatedCost, scheduledDate, address } = orderDetails;
  
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: userEmail,
    subject: '🎉 Order Confirmed - Painter Connect',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8fafc; padding: 20px;">
        <div style="background: linear-gradient(135deg, #667eea, #764ba2); padding: 30px; border-radius: 15px; text-align: center; margin-bottom: 20px;">
          <h1 style="color: white; margin: 0; font-size: 28px;">🎨 Order Confirmed!</h1>
          <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0; font-size: 16px;">Your painting service has been booked successfully</p>
        </div>
        
        <div style="background: white; padding: 25px; border-radius: 15px; box-shadow: 0 4px 15px rgba(0,0,0,0.1);">
          <h2 style="color: #1a202c; margin-bottom: 20px; font-size: 22px;">📋 Order Details</h2>
          
          <div style="background: #f7fafc; padding: 15px; border-radius: 10px; margin-bottom: 15px;">
            <p style="margin: 5px 0; color: #4a5568;"><strong>🆔 Booking ID:</strong> ${bookingId}</p>
            <p style="margin: 5px 0; color: #4a5568;"><strong>👨🎨 Painter:</strong> ${painterName}</p>
            <p style="margin: 5px 0; color: #4a5568;"><strong>📦 Package:</strong> ${servicePackage}</p>
            <p style="margin: 5px 0; color: #4a5568;"><strong>🏠 Property:</strong> ${propertyType}</p>
            <p style="margin: 5px 0; color: #4a5568;"><strong>📐 Area:</strong> ${area} sq ft</p>
            <p style="margin: 5px 0; color: #4a5568;"><strong>📅 Scheduled:</strong> ${new Date(scheduledDate).toLocaleDateString()}</p>
          </div>
          
          <div style="background: #e6fffa; padding: 15px; border-radius: 10px; margin-bottom: 15px; border-left: 4px solid #10b981;">
            <p style="margin: 5px 0; color: #065f46;"><strong>💰 Total Cost:</strong> ₹${estimatedCost.toLocaleString()}</p>
          </div>
          
          <div style="background: #f0f9ff; padding: 15px; border-radius: 10px; margin-bottom: 20px;">
            <h3 style="color: #0c4a6e; margin-bottom: 10px;">📍 Service Address</h3>
            <p style="margin: 0; color: #0369a1;">${address.street}, ${address.city}, ${address.state} - ${address.pincode}</p>
          </div>
          
          <div style="background: #fef3c7; padding: 15px; border-radius: 10px; margin-bottom: 20px;">
            <h3 style="color: #92400e; margin-bottom: 10px;">⏰ What's Next?</h3>
            <ul style="margin: 0; padding-left: 20px; color: #b45309;">
              <li>Our painter will contact you 24 hours before the scheduled date</li>
              <li>Payment will be collected after work completion</li>
              <li>You'll receive updates on your dashboard</li>
            </ul>
          </div>
          
          <div style="text-align: center; margin-top: 25px;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard" style="background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 12px 25px; text-decoration: none; border-radius: 8px; font-weight: bold;">View Dashboard</a>
          </div>
        </div>
        
        <div style="text-align: center; margin-top: 20px; color: #718096; font-size: 14px;">
          <p>Need help? Contact us at support@painterconnect.com or call 1800-123-4567</p>
          <p style="margin-top: 10px;">© 2024 Painter Connect. All rights reserved.</p>
        </div>
      </div>
    `
  };

  await transporter.sendMail(mailOptions);
};

const sendConsultancyConfirmationEmail = async (userEmail, consultancyDetails) => {
  const { consultancyId, type, scheduledDate, topics, cost } = consultancyDetails;
  
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: userEmail,
    subject: '💬 Consultancy Booked - Painter Connect',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8fafc; padding: 20px;">
        <div style="background: linear-gradient(135deg, #f093fb, #f5576c); padding: 30px; border-radius: 15px; text-align: center; margin-bottom: 20px;">
          <h1 style="color: white; margin: 0; font-size: 28px;">💬 Consultancy Booked!</h1>
          <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0; font-size: 16px;">Your expert consultation is confirmed</p>
        </div>
        
        <div style="background: white; padding: 25px; border-radius: 15px; box-shadow: 0 4px 15px rgba(0,0,0,0.1);">
          <h2 style="color: #1a202c; margin-bottom: 20px; font-size: 22px;">📋 Consultancy Details</h2>
          
          <div style="background: #f7fafc; padding: 15px; border-radius: 10px; margin-bottom: 15px;">
            <p style="margin: 5px 0; color: #4a5568;"><strong>🆔 Consultancy ID:</strong> ${consultancyId}</p>
            <p style="margin: 5px 0; color: #4a5568;"><strong>📍 Type:</strong> ${type === 'online' ? '💻 Online (Video Call)' : '🏠 On-site Visit'}</p>
            <p style="margin: 5px 0; color: #4a5568;"><strong>📅 Scheduled:</strong> ${new Date(scheduledDate).toLocaleString()}</p>
            <p style="margin: 5px 0; color: #4a5568;"><strong>💰 Cost:</strong> ₹${cost}</p>
          </div>
          
          <div style="background: #f0f9ff; padding: 15px; border-radius: 10px; margin-bottom: 20px;">
            <h3 style="color: #0c4a6e; margin-bottom: 10px;">🎯 Discussion Topics</h3>
            <ul style="margin: 0; padding-left: 20px; color: #0369a1;">
              ${topics.map(topic => `<li>${topic.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}</li>`).join('')}
            </ul>
          </div>
          
          <div style="text-align: center; margin-top: 25px;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard" style="background: linear-gradient(135deg, #f093fb, #f5576c); color: white; padding: 12px 25px; text-decoration: none; border-radius: 8px; font-weight: bold;">View Dashboard</a>
          </div>
        </div>
        
        <div style="text-align: center; margin-top: 20px; color: #718096; font-size: 14px;">
          <p>Need help? Contact us at support@painterconnect.com or call 1800-123-4567</p>
        </div>
      </div>
    `
  };

  await transporter.sendMail(mailOptions);
};

module.exports = {
  sendOrderConfirmationEmail,
  sendConsultancyConfirmationEmail
};