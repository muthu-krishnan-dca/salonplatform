const { getDB } = require('../config/db');
const { getAvailableSlots } = require('../services/slotService');
const { createBookingAtomic } = require('../services/bookingService');

exports.getAvailableSlots = async (req, res) => {
  try {
    const { stylistId, serviceId, date } = req.query;

    if (!stylistId || !serviceId || !date) {
      return res.status(400).json({ success: false, message: 'stylistId, serviceId, and date (YYYY-MM-DD) are required' });
    }

    const db = getDB();
    const service = db.prepare('SELECT duration_mins FROM services WHERE id = ?').get(serviceId);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    const slotsData = getAvailableSlots(Number(stylistId), Number(service.duration_mins), date);
    res.json({ success: true, data: slotsData });
  } catch (error) {
    console.error('getAvailableSlots error:', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to calculate time slots' });
  }
};

exports.createBooking = async (req, res) => {
  try {
    const customerId = req.user.id;
    const { salonId, stylistId, serviceId, bookingDate, startTime, notes, paymentStatus } = req.body;

    if (!salonId || !stylistId || !serviceId || !bookingDate || !startTime) {
      return res.status(400).json({
        success: false,
        message: 'Missing required booking details (salonId, stylistId, serviceId, bookingDate, startTime)'
      });
    }

    // Atomic execution with concurrency lock & double-booking prevention
    const booking = createBookingAtomic({
      customerId,
      salonId: Number(salonId),
      stylistId: Number(stylistId),
      serviceId: Number(serviceId),
      bookingDate,
      startTime,
      notes,
      paymentStatus: paymentStatus || 'PAID_AT_SALON'
    });

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully!',
      booking
    });
  } catch (error) {
    console.error('createBooking error:', error);
    if (error.code === 'SLOT_COLLISION') {
      return res.status(409).json({
        success: false,
        code: 'SLOT_COLLISION',
        message: error.message
      });
    }
    res.status(400).json({
      success: false,
      message: error.message || 'Booking failed'
    });
  }
};

exports.getMyBookings = async (req, res) => {
  try {
    const db = getDB();
    const customerId = req.user.id;

    const bookings = db.prepare(`
      SELECT 
        b.*,
        s.name as salon_name, s.address as salon_address, s.city as salon_city, s.phone as salon_phone, s.banner_image as salon_image,
        sv.name as service_name, sv.duration_mins, sv.category as service_category,
        st.name as stylist_name, st.title as stylist_title, st.photo_url as stylist_photo
      FROM bookings b
      JOIN salons s ON b.salon_id = s.id
      JOIN services sv ON b.service_id = sv.id
      JOIN stylists st ON b.stylist_id = st.id
      WHERE b.customer_id = ?
      ORDER BY b.booking_date DESC, b.start_time DESC
    `).all(customerId);

    res.json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (error) {
    console.error('getMyBookings error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve bookings' });
  }
};

exports.cancelBooking = async (req, res) => {
  try {
    const db = getDB();
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    const booking = db.prepare(`
      SELECT b.*, s.owner_id 
      FROM bookings b 
      JOIN salons s ON b.salon_id = s.id 
      WHERE b.id = ?
    `).get(id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Authorization check
    if (userRole === 'CUSTOMER' && booking.customer_id !== userId) {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this booking' });
    }
    if (userRole === 'SALON_OWNER' && booking.owner_id !== userId) {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this booking' });
    }

    if (booking.status === 'CANCELLED') {
      return res.status(400).json({ success: false, message: 'Booking is already cancelled' });
    }

    db.prepare(`UPDATE bookings SET status = 'CANCELLED' WHERE id = ?`).run(id);

    res.json({
      success: true,
      message: 'Booking cancelled successfully'
    });
  } catch (error) {
    console.error('cancelBooking error:', error);
    res.status(500).json({ success: false, message: 'Failed to cancel booking' });
  }
};

exports.getSalonBookings = async (req, res) => {
  try {
    const db = getDB();
    const ownerId = req.user.id;
    const salon = db.prepare('SELECT id FROM salons WHERE owner_id = ?').get(ownerId);

    if (!salon) {
      return res.status(404).json({ success: false, message: 'Salon not found for this owner' });
    }

    const { date, status } = req.query;

    let query = `
      SELECT 
        b.*,
        u.name as customer_name, u.email as customer_email, u.phone as customer_phone, u.avatar as customer_avatar,
        sv.name as service_name, sv.duration_mins, sv.category as service_category,
        st.name as stylist_name, st.title as stylist_title
      FROM bookings b
      JOIN users u ON b.customer_id = u.id
      JOIN services sv ON b.service_id = sv.id
      JOIN stylists st ON b.stylist_id = st.id
      WHERE b.salon_id = ?
    `;
    const params = [salon.id];

    if (date) {
      query += ` AND b.booking_date = ?`;
      params.push(date);
    }
    if (status && status !== 'ALL') {
      query += ` AND b.status = ?`;
      params.push(status);
    }

    query += ` ORDER BY b.booking_date DESC, b.start_time ASC`;

    const bookings = db.prepare(query).all(...params);

    res.json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (error) {
    console.error('getSalonBookings error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch salon bookings' });
  }
};

exports.updateBookingStatus = async (req, res) => {
  try {
    const db = getDB();
    const { id } = req.params;
    const { status } = req.body;
    const ownerId = req.user.id;

    if (!['CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const booking = db.prepare(`
      SELECT b.*, s.owner_id 
      FROM bookings b 
      JOIN salons s ON b.salon_id = s.id 
      WHERE b.id = ?
    `).get(id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (req.user.role === 'SALON_OWNER' && booking.owner_id !== ownerId) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run(status, id);

    res.json({
      success: true,
      message: `Booking updated to ${status}`
    });
  } catch (error) {
    console.error('updateBookingStatus error:', error);
    res.status(500).json({ success: false, message: 'Failed to update status' });
  }
};
