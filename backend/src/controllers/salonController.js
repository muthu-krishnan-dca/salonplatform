const { getDB } = require('../config/db');

exports.getAllSalons = async (req, res) => {
  try {
    const db = getDB();
    const { city, category, search, minRating } = req.query;

    let query = `
      SELECT DISTINCT s.*, 
        (SELECT COUNT(*) FROM services WHERE salon_id = s.id AND is_active = 1) as services_count,
        (SELECT COUNT(*) FROM stylists WHERE salon_id = s.id AND is_active = 1) as stylists_count,
        (SELECT MIN(price) FROM services WHERE salon_id = s.id AND is_active = 1) as starting_price
      FROM salons s
      LEFT JOIN services sv ON s.id = sv.salon_id
      WHERE s.status = 'ACTIVE'
    `;
    const params = [];

    if (city && city !== 'All') {
      query += ` AND LOWER(s.city) = LOWER(?)`;
      params.push(city);
    }

    if (category && category !== 'All') {
      query += ` AND LOWER(sv.category) = LOWER(?)`;
      params.push(category);
    }

    if (search && search.trim() !== '') {
      const searchTerm = `%${search.toLowerCase().trim()}%`;
      query += ` AND (LOWER(s.name) LIKE ? OR LOWER(s.address) LIKE ? OR LOWER(s.city) LIKE ? OR LOWER(s.description) LIKE ?)`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }

    if (minRating) {
      query += ` AND s.rating >= ?`;
      params.push(Number(minRating));
    }

    query += ` ORDER BY s.rating DESC, s.review_count DESC`;

    const salons = db.prepare(query).all(...params);

    res.json({
      success: true,
      count: salons.length,
      salons
    });
  } catch (error) {
    console.error('getAllSalons error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch salons' });
  }
};

exports.getSalonDetails = async (req, res) => {
  try {
    const db = getDB();
    const { idOrSlug } = req.params;

    let salon = null;
    if (!isNaN(idOrSlug)) {
      salon = db.prepare('SELECT * FROM salons WHERE id = ?').get(Number(idOrSlug));
    } else {
      salon = db.prepare('SELECT * FROM salons WHERE slug = ?').get(idOrSlug);
    }

    if (!salon) {
      return res.status(404).json({ success: false, message: 'Salon not found' });
    }

    // Get Active Services
    const services = db.prepare(`
      SELECT * FROM services 
      WHERE salon_id = ? AND is_active = 1
      ORDER BY category ASC, price ASC
    `).all(Number(salon.id));

    // Get Active Stylists
    const stylists = db.prepare(`
      SELECT * FROM stylists 
      WHERE salon_id = ? AND is_active = 1
      ORDER BY rating DESC
    `).all(Number(salon.id));

    // Attach mapped services to each stylist
    const stylistsWithServices = stylists.map(stylist => {
      const mappedServices = db.prepare(`
        SELECT service_id FROM stylist_services WHERE stylist_id = ?
      `).all(Number(stylist.id)).map(r => r.service_id);

      return {
        ...stylist,
        service_ids: mappedServices
      };
    });

    res.json({
      success: true,
      salon,
      services,
      stylists: stylistsWithServices
    });
  } catch (error) {
    console.error('getSalonDetails error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch salon details' });
  }
};

exports.getCitiesAndCategories = async (req, res) => {
  try {
    const db = getDB();
    const citiesRows = db.prepare(`
      SELECT city, COUNT(*) as count 
      FROM salons 
      WHERE status = 'ACTIVE' 
      GROUP BY city
      ORDER BY count DESC
    `).all();

    const categoriesRows = db.prepare(`
      SELECT DISTINCT category 
      FROM services 
      WHERE is_active = 1
      ORDER BY category ASC
    `).all();

    res.json({
      success: true,
      cities: citiesRows,
      categories: categoriesRows.map(c => c.category)
    });
  } catch (error) {
    console.error('getCitiesAndCategories error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch metadata' });
  }
};
