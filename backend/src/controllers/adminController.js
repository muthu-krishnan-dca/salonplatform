const { getDB } = require('../config/db');

exports.getAdminDashboardStats = async (req, res) => {
  try {
    const db = getDB();

    const totalRevenue = db.prepare("SELECT COALESCE(SUM(total_amount), 0) as total FROM bookings WHERE status IN ('CONFIRMED', 'COMPLETED')").get().total;
    const totalBookings = db.prepare('SELECT COUNT(*) as count FROM bookings').get().count;
    const activeSalons = db.prepare("SELECT COUNT(*) as count FROM salons WHERE status = 'ACTIVE'").get().count;
    const totalCustomers = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'CUSTOMER'").get().count;
    const totalStylists = db.prepare("SELECT COUNT(*) as count FROM stylists WHERE is_active = 1").get().count;

    const recentBookings = db.prepare(`
      SELECT 
        b.id, b.booking_number, b.booking_date, b.start_time, b.total_amount, b.status, b.created_at,
        u.name as customer_name,
        s.name as salon_name, s.city as salon_city,
        sv.name as service_name,
        st.name as stylist_name
      FROM bookings b
      JOIN users u ON b.customer_id = u.id
      JOIN salons s ON b.salon_id = s.id
      JOIN services sv ON b.service_id = sv.id
      JOIN stylists st ON b.stylist_id = st.id
      ORDER BY b.created_at DESC
      LIMIT 10
    `).all();

    const revenueByCity = db.prepare(`
      SELECT s.city, COUNT(b.id) as bookings_count, COALESCE(SUM(b.total_amount), 0) as total_revenue
      FROM salons s
      LEFT JOIN bookings b ON s.id = b.salon_id AND b.status IN ('CONFIRMED', 'COMPLETED')
      GROUP BY s.city
      ORDER BY total_revenue DESC
    `).all();

    res.json({
      success: true,
      stats: {
        totalRevenue,
        totalBookings,
        activeSalons,
        totalCustomers,
        totalStylists
      },
      recentBookings,
      revenueByCity
    });
  } catch (error) {
    console.error('getAdminDashboardStats error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve admin stats' });
  }
};

exports.getAllSalonsForAdmin = async (req, res) => {
  try {
    const db = getDB();
    const salons = db.prepare(`
      SELECT s.*, u.name as owner_name, u.email as owner_email, u.phone as owner_phone,
        (SELECT COUNT(*) FROM bookings WHERE salon_id = s.id) as total_bookings,
        (SELECT COALESCE(SUM(total_amount), 0) FROM bookings WHERE salon_id = s.id AND status IN ('CONFIRMED', 'COMPLETED')) as total_revenue
      FROM salons s
      JOIN users u ON s.owner_id = u.id
      ORDER BY s.created_at DESC
    `).all();

    res.json({ success: true, count: salons.length, salons });
  } catch (error) {
    console.error('getAllSalonsForAdmin error:', error);
    res.status(500).json({ success: false, message: 'Failed to list salons' });
  }
};

exports.updateSalonStatus = async (req, res) => {
  try {
    const db = getDB();
    const { id } = req.params;
    const { status } = req.body;

    if (!['ACTIVE', 'PENDING_APPROVAL', 'SUSPENDED'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    db.prepare('UPDATE salons SET status = ? WHERE id = ?').run(status, id);

    res.json({
      success: true,
      message: `Salon status updated to ${status}`
    });
  } catch (error) {
    console.error('updateSalonStatus error:', error);
    res.status(500).json({ success: false, message: 'Failed to update salon status' });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const db = getDB();
    const users = db.prepare(`
      SELECT id, name, email, role, phone, avatar, created_at,
        (SELECT COUNT(*) FROM bookings WHERE customer_id = users.id) as bookings_count
      FROM users
      ORDER BY created_at DESC
    `).all();

    res.json({ success: true, count: users.length, users });
  } catch (error) {
    console.error('getAllUsers error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch users' });
  }
};
