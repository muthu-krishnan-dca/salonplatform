const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { authenticateToken } = require('../middleware/auth');

// Public/Customer slot query
router.get('/slots', bookingController.getAvailableSlots);

// Customer bookings
router.post('/', authenticateToken, bookingController.createBooking);
router.get('/my', authenticateToken, bookingController.getMyBookings);
router.post('/:id/cancel', authenticateToken, bookingController.cancelBooking);

// Salon Owner specific booking endpoints
router.get('/salon', authenticateToken, bookingController.getSalonBookings);
router.patch('/:id/status', authenticateToken, bookingController.updateBookingStatus);

module.exports = router;
