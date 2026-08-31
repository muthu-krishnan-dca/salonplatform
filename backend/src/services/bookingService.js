const { getDB } = require('../config/db');
const { timeToMinutes, minutesToTime } = require('./slotService');

function createBookingAtomic({
  customerId,
  salonId,
  stylistId,
  serviceId,
  bookingDate,
  startTime,
  notes = '',
  paymentStatus = 'PAID_AT_SALON'
}) {
  const db = getDB();

  const executeBookingTransaction = db.transaction(() => {
    // 1. Verify Salon
    const salon = db.prepare('SELECT id, status, open_time, close_time FROM salons WHERE id = ?').get(salonId);
    if (!salon || salon.status !== 'ACTIVE') {
      throw new Error('Salon is currently unavailable or inactive.');
    }

    // 2. Verify Service
    const service = db.prepare('SELECT id, name, price, duration_mins, is_active FROM services WHERE id = ? AND salon_id = ?').get(serviceId, salonId);
    if (!service || !service.is_active) {
      throw new Error('Service is not available.');
    }

    // 3. Verify Stylist
    const stylist = db.prepare('SELECT id, name, start_time, end_time, is_active FROM stylists WHERE id = ? AND salon_id = ?').get(stylistId, salonId);
    if (!stylist || !stylist.is_active) {
      throw new Error('Stylist is not available.');
    }

    // 4. Calculate End Time
    const startMin = timeToMinutes(startTime);
    const endMin = startMin + service.duration_mins;
    const endTime = minutesToTime(endMin);

    const stylistStartMin = timeToMinutes(stylist.start_time || '09:00');
    const stylistEndMin = timeToMinutes(stylist.end_time || '20:00');
    if (startMin < stylistStartMin || endMin > stylistEndMin) {
      throw new Error(`Stylist is only available between ${stylist.start_time} and ${stylist.end_time}.`);
    }

    // 5. CRITICAL: Concurrency Collision Check
    // Overlap: (new_start < existing_end) AND (new_end > existing_start)
    const existingBookings = db.prepare(`
      SELECT id, booking_number, start_time, end_time
      FROM bookings
      WHERE stylist_id = ?
        AND booking_date = ?
        AND status NOT IN ('CANCELLED')
    `).all(stylistId, bookingDate);

    const hasCollision = existingBookings.some(b => {
      const bStart = timeToMinutes(b.start_time);
      const bEnd = timeToMinutes(b.end_time);
      return (startMin < bEnd) && (endMin > bStart);
    });

    if (hasCollision) {
      const err = new Error('DOUBLE_BOOKING_CONFLICT: This time slot was just taken by another customer. Please select another slot.');
      err.code = 'SLOT_COLLISION';
      throw err;
    }

    // 6. Generate Unique Booking Reference
    const datePrefix = bookingDate.replace(/-/g, '').slice(2);
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const bookingNumber = `BK-${datePrefix}-${randomSuffix}`;

    // 7. Insert Booking
    const insertBooking = db.prepare(`
      INSERT INTO bookings (
        booking_number, customer_id, salon_id, stylist_id, service_id,
        booking_date, start_time, end_time, total_amount, status, payment_status, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'CONFIRMED', ?, ?)
    `);

    const result = insertBooking.run(
      bookingNumber,
      customerId,
      salonId,
      stylistId,
      serviceId,
      bookingDate,
      startTime,
      endTime,
      service.price,
      paymentStatus,
      notes
    );

    // 8. Fetch full booking details
    const createdBooking = db.prepare(`
      SELECT 
        b.*,
        u.name as customer_name, u.email as customer_email, u.phone as customer_phone,
        s.name as salon_name, s.address as salon_address, s.city as salon_city, s.phone as salon_phone,
        sv.name as service_name, sv.duration_mins,
        st.name as stylist_name, st.title as stylist_title
      FROM bookings b
      JOIN users u ON b.customer_id = u.id
      JOIN salons s ON b.salon_id = s.id
      JOIN services sv ON b.service_id = sv.id
      JOIN stylists st ON b.stylist_id = st.id
      WHERE b.id = ?
    `).get(result.lastInsertRowid);

    return createdBooking;
  });

  return executeBookingTransaction();
}

module.exports = {
  createBookingAtomic
};
