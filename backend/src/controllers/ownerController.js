const { getDB } = require('../config/db');

exports.getMySalonProfile = async (req, res) => {
  try {
    const db = getDB();
    const ownerId = req.user.id;

    const salon = db.prepare('SELECT * FROM salons WHERE owner_id = ?').get(ownerId);
    if (!salon) {
      return res.status(404).json({ success: false, message: 'No salon registered for this owner' });
    }

    const services = db.prepare('SELECT * FROM services WHERE salon_id = ? ORDER BY category, price').all(salon.id);
    const stylists = db.prepare('SELECT * FROM stylists WHERE salon_id = ? ORDER BY rating DESC').all(salon.id);

    // Get mapped service ids for each stylist
    const stylistsWithServices = stylists.map(st => {
      const sids = db.prepare('SELECT service_id FROM stylist_services WHERE stylist_id = ?').all(st.id).map(r => r.service_id);
      return { ...st, service_ids: sids };
    });

    // Today's summary stats
    const today = new Date().toISOString().split('T')[0];
    const stats = {
      totalServices: services.length,
      totalStylists: stylists.length,
      todayBookings: db.prepare('SELECT COUNT(*) as c FROM bookings WHERE salon_id = ? AND booking_date = ?').get(salon.id, today).c,
      totalRevenue: db.prepare("SELECT COALESCE(SUM(total_amount), 0) as rev FROM bookings WHERE salon_id = ? AND status IN ('CONFIRMED', 'COMPLETED')").get(salon.id).rev,
      allTimeBookings: db.prepare('SELECT COUNT(*) as c FROM bookings WHERE salon_id = ?').get(salon.id).c
    };

    res.json({
      success: true,
      salon,
      services,
      stylists: stylistsWithServices,
      stats
    });
  } catch (error) {
    console.error('getMySalonProfile error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch salon profile' });
  }
};

exports.updateSalonProfile = async (req, res) => {
  try {
    const db = getDB();
    const ownerId = req.user.id;
    const { name, tagline, description, address, city, phone, email, open_time, close_time, banner_image, logo_image } = req.body;

    const salon = db.prepare('SELECT id FROM salons WHERE owner_id = ?').get(ownerId);
    if (!salon) {
      return res.status(404).json({ success: false, message: 'Salon not found' });
    }

    db.prepare(`
      UPDATE salons 
      SET name = COALESCE(?, name),
          tagline = COALESCE(?, tagline),
          description = COALESCE(?, description),
          address = COALESCE(?, address),
          city = COALESCE(?, city),
          phone = COALESCE(?, phone),
          email = COALESCE(?, email),
          open_time = COALESCE(?, open_time),
          close_time = COALESCE(?, close_time),
          banner_image = COALESCE(?, banner_image),
          logo_image = COALESCE(?, logo_image)
      WHERE id = ?
    `).run(name, tagline, description, address, city, phone, email, open_time, close_time, banner_image, logo_image, salon.id);

    const updatedSalon = db.prepare('SELECT * FROM salons WHERE id = ?').get(salon.id);

    res.json({
      success: true,
      message: 'Salon profile updated successfully',
      salon: updatedSalon
    });
  } catch (error) {
    console.error('updateSalonProfile error:', error);
    res.status(500).json({ success: false, message: 'Failed to update salon profile' });
  }
};

// Services Management
exports.addService = async (req, res) => {
  try {
    const db = getDB();
    const ownerId = req.user.id;
    const salon = db.prepare('SELECT id FROM salons WHERE owner_id = ?').get(ownerId);
    if (!salon) return res.status(404).json({ success: false, message: 'Salon not found' });

    const { name, category, description, price, duration_mins, image_url } = req.body;
    if (!name || !category || !price || !duration_mins) {
      return res.status(400).json({ success: false, message: 'Name, category, price, and duration are required' });
    }

    const result = db.prepare(`
      INSERT INTO services (salon_id, name, category, description, price, duration_mins, image_url, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1)
    `).run(salon.id, name, category, description || '', Number(price), Number(duration_mins), image_url || '');

    const newService = db.prepare('SELECT * FROM services WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ success: true, message: 'Service added', service: newService });
  } catch (error) {
    console.error('addService error:', error);
    res.status(500).json({ success: false, message: 'Failed to add service' });
  }
};

exports.updateService = async (req, res) => {
  try {
    const db = getDB();
    const { id } = req.params;
    const { name, category, description, price, duration_mins, is_active, image_url } = req.body;

    db.prepare(`
      UPDATE services 
      SET name = COALESCE(?, name),
          category = COALESCE(?, category),
          description = COALESCE(?, description),
          price = COALESCE(?, price),
          duration_mins = COALESCE(?, duration_mins),
          is_active = COALESCE(?, is_active),
          image_url = COALESCE(?, image_url)
      WHERE id = ?
    `).run(name, category, description, price ? Number(price) : null, duration_mins ? Number(duration_mins) : null, is_active !== undefined ? Number(is_active) : null, image_url, id);

    const updated = db.prepare('SELECT * FROM services WHERE id = ?').get(id);
    res.json({ success: true, message: 'Service updated', service: updated });
  } catch (error) {
    console.error('updateService error:', error);
    res.status(500).json({ success: false, message: 'Failed to update service' });
  }
};

exports.deleteService = async (req, res) => {
  try {
    const db = getDB();
    const { id } = req.params;
    db.prepare('DELETE FROM services WHERE id = ?').run(id);
    res.json({ success: true, message: 'Service deleted' });
  } catch (error) {
    console.error('deleteService error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete service' });
  }
};

// Stylist Management
exports.addStylist = async (req, res) => {
  try {
    const db = getDB();
    const ownerId = req.user.id;
    const salon = db.prepare('SELECT id FROM salons WHERE owner_id = ?').get(ownerId);
    if (!salon) return res.status(404).json({ success: false, message: 'Salon not found' });

    const { name, title, bio, photo_url, experience_years, start_time, end_time, service_ids = [] } = req.body;
    if (!name || !title) {
      return res.status(400).json({ success: false, message: 'Name and title are required' });
    }

    const result = db.prepare(`
      INSERT INTO stylists (salon_id, name, title, bio, photo_url, experience_years, start_time, end_time, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
    `).run(
      salon.id,
      name,
      title,
      bio || '',
      photo_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
      experience_years ? Number(experience_years) : 3,
      start_time || '09:00',
      end_time || '20:00'
    );

    const stylistId = result.lastInsertRowid;

    // Attach services
    const insertSS = db.prepare('INSERT INTO stylist_services (stylist_id, service_id) VALUES (?, ?)');
    for (const sid of service_ids) {
      try { insertSS.run(stylistId, sid); } catch (e) {}
    }

    const createdStylist = db.prepare('SELECT * FROM stylists WHERE id = ?').get(stylistId);
    res.status(201).json({ success: true, message: 'Stylist added successfully', stylist: { ...createdStylist, service_ids } });
  } catch (error) {
    console.error('addStylist error:', error);
    res.status(500).json({ success: false, message: 'Failed to add stylist' });
  }
};

exports.updateStylist = async (req, res) => {
  try {
    const db = getDB();
    const { id } = req.params;
    const { name, title, bio, photo_url, experience_years, start_time, end_time, is_active, service_ids } = req.body;

    db.prepare(`
      UPDATE stylists
      SET name = COALESCE(?, name),
          title = COALESCE(?, title),
          bio = COALESCE(?, bio),
          photo_url = COALESCE(?, photo_url),
          experience_years = COALESCE(?, experience_years),
          start_time = COALESCE(?, start_time),
          end_time = COALESCE(?, end_time),
          is_active = COALESCE(?, is_active)
      WHERE id = ?
    `).run(
      name,
      title,
      bio,
      photo_url,
      experience_years !== undefined ? Number(experience_years) : null,
      start_time,
      end_time,
      is_active !== undefined ? Number(is_active) : null,
      id
    );

    if (Array.isArray(service_ids)) {
      db.prepare('DELETE FROM stylist_services WHERE stylist_id = ?').run(id);
      const insertSS = db.prepare('INSERT INTO stylist_services (stylist_id, service_id) VALUES (?, ?)');
      for (const sid of service_ids) {
        try { insertSS.run(id, sid); } catch (e) {}
      }
    }

    const updated = db.prepare('SELECT * FROM stylists WHERE id = ?').get(id);
    res.json({ success: true, message: 'Stylist updated', stylist: updated });
  } catch (error) {
    console.error('updateStylist error:', error);
    res.status(500).json({ success: false, message: 'Failed to update stylist' });
  }
};

exports.deleteStylist = async (req, res) => {
  try {
    const db = getDB();
    const { id } = req.params;
    db.prepare('DELETE FROM stylists WHERE id = ?').run(id);
    res.json({ success: true, message: 'Stylist deleted' });
  } catch (error) {
    console.error('deleteStylist error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete stylist' });
  }
};
