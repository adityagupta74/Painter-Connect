const mongoose = require('mongoose');
const User = require('./models/User');
const Painter = require('./models/Painter');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/painter-connect')
  .then(() => console.log('Connected to MongoDB for cleanup'))
  .catch(err => console.error('MongoDB connection error:', err));

async function cleanupTestData() {
  try {
    console.log('Starting complete database cleanup...');

    // Delete all documents from known models
    const User = require('./models/User');
    const Painter = require('./models/Painter');
    const Booking = require('./models/Booking');
    const Consultancy = require('./models/Consultancy');

    const userResult = await User.deleteMany({});
    console.log(`Deleted ${userResult.deletedCount} users`);

    const painterResult = await Painter.deleteMany({});
    console.log(`Deleted ${painterResult.deletedCount} painters`);

    const bookingResult = await Booking.deleteMany({});
    console.log(`Deleted ${bookingResult.deletedCount} bookings`);

    const consultancyResult = await Consultancy.deleteMany({});
    console.log(`Deleted ${consultancyResult.deletedCount} consultancies`);

    console.log('Complete database cleanup completed successfully');
  } catch (error) {
    console.error('Error during cleanup:', error);
  } finally {
    mongoose.connection.close();
  }
}

// Run cleanup if this script is executed directly
if (require.main === module) {
  cleanupTestData();
}

module.exports = cleanupTestData;
