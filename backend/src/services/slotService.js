const { getDB } = require('../config/db');

function timeToMinutes(timeStr) {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

function minutesToTime(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function getAvailableSlots(stylistId, serviceDurationMins, bookingDate) {
  const db = getDB();
  const stylist = db.prepare(`
    SELECT s.*, sa.open_time as salon_open, sa.close_time as salon_close
    FROM stylists s
    JOIN salons sa ON s.salon_id = sa.id
    WHERE s.id = ? AND s.is_active = 1
  `).get(stylistId);

  if (!stylist) {
    throw new Error('Stylist not found or currently inactive');
  }

  const workStartMin = Math.max(timeToMinutes(stylist.start_time || '09:00'), timeToMinutes(stylist.salon_open || '09:00'));
  const workEndMin = Math.min(timeToMinutes(stylist.end_time || '20:00'), timeToMinutes(stylist.salon_close || '21:00'));

  const existingBookings = db.prepare(`
    SELECT start_time, end_time, status
    FROM bookings
    WHERE stylist_id = ? 
      AND booking_date = ? 
      AND status NOT IN ('CANCELLED')
  `).all(stylistId, bookingDate);

  const bookingsInMinutes = existingBookings.map(b => ({
    start: timeToMinutes(b.start_time),
    end: timeToMinutes(b.end_time)
  }));

  const slots = [];
  const slotInterval = 30;

  for (let current = workStartMin; current + serviceDurationMins <= workEndMin; current += slotInterval) {
    const slotStart = current;
    const slotEnd = current + serviceDurationMins;

    const hasCollision = bookingsInMinutes.some(b => 
      slotStart < b.end && slotEnd > b.start
    );

    const slotStartTimeStr = minutesToTime(slotStart);
    const slotEndTimeStr = minutesToTime(slotEnd);

    slots.push({
      start_time: slotStartTimeStr,
      end_time: slotEndTimeStr,
      duration_mins: serviceDurationMins,
      is_available: !hasCollision
    });
  }

  return {
    stylist_id: stylist.id,
    stylist_name: stylist.name,
    booking_date: bookingDate,
    duration_mins: serviceDurationMins,
    total_slots: slots.length,
    available_slots_count: slots.filter(s => s.is_available).length,
    slots
  };
}

module.exports = {
  timeToMinutes,
  minutesToTime,
  getAvailableSlots
};
