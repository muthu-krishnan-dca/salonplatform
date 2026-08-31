const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDB } = require('../config/db');
const { JWT_SECRET } = require('../middleware/auth');

function generateToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

exports.register = async (req, res) => {
  try {
    const db = getDB();
    const { name, email, password, role = 'CUSTOMER', phone, salonName, city, address } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase());
    if (existing) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists' });
    }

    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(password, salt);

    const validRole = ['CUSTOMER', 'SALON_OWNER', 'ADMIN'].includes(role) ? role : 'CUSTOMER';

    const insertUser = db.prepare(`
      INSERT INTO users (name, email, password_hash, role, phone)
      VALUES (?, ?, ?, ?, ?)
    `);

    const result = insertUser.run(name, email.toLowerCase(), passwordHash, validRole, phone || '');
    const userId = result.lastInsertRowid;

    // If registering as a salon owner, automatically initialize their salon record
    let createdSalonId = null;
    if (validRole === 'SALON_OWNER' && salonName) {
      const slug = salonName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Math.floor(100 + Math.random() * 900);
      const insertSalon = db.prepare(`
        INSERT INTO salons (owner_id, name, slug, tagline, description, address, city, phone, email, banner_image, logo_image, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE')
      `);

      const salonRes = insertSalon.run(
        userId,
        salonName,
        slug,
        'Premium Salon & Spa Experience',
        'Welcome to ' + salonName + '. We offer high-quality grooming and beauty care.',
        address || 'Main Road',
        city || 'Chennai',
        phone || '',
        email.toLowerCase(),
        'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1200&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=200&auto=format&fit=crop&q=80'
      );
      createdSalonId = salonRes.lastInsertRowid;

      // Seed starter services for the newly created salon
      const insertService = db.prepare(`
        INSERT INTO services (salon_id, name, category, price, duration_mins, description, image_url)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);

      const s1 = insertService.run(
        createdSalonId,
        'Signature Haircut & Styling',
        'Haircut',
        400,
        30,
        'Precision scissor cut, hair wash, blow dry & styling.',
        'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=400&auto=format&fit=crop&q=80'
      );
      const s2 = insertService.run(
        createdSalonId,
        'Executive Beard Sculpting & Shave',
        'Beard & Shave',
        250,
        25,
        'Hot towel treatment, precision razor edging & beard oil massage.',
        'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=400&auto=format&fit=crop&q=80'
      );
      const s3 = insertService.run(
        createdSalonId,
        'Hydra Glow Radiance Facial',
        'Facial & Skin',
        1200,
        60,
        'Deep pore cleansing, hyaluronic hydration & revitalizing facial massage.',
        'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=400&auto=format&fit=crop&q=80'
      );

      // Seed a starter Head Stylist
      const insertStylist = db.prepare(`
        INSERT INTO stylists (salon_id, name, title, bio, rating, experience_years, start_time, end_time, photo_url)
        VALUES (?, ?, ?, ?, 4.9, 4, '09:00', '20:00', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80')
      `);
      const stylistRes = insertStylist.run(
        createdSalonId,
        name + ' (Lead Stylist)',
        'Master Stylist & Aesthetician',
        'Specialist in precision styling, skin therapy and hair treatments.'
      );
      const stylistId = stylistRes.lastInsertRowid;

      // Link stylist to services
      const insertStylistService = db.prepare(`
        INSERT INTO stylist_services (stylist_id, service_id)
        VALUES (?, ?)
      `);
      insertStylistService.run(stylistId, s1.lastInsertRowid);
      insertStylistService.run(stylistId, s2.lastInsertRowid);
      insertStylistService.run(stylistId, s3.lastInsertRowid);
    }

    const newUser = db.prepare('SELECT id, name, email, role, phone, avatar FROM users WHERE id = ?').get(userId);
    const token = generateToken(newUser);

    res.status(201).json({
      success: true,
      message: 'Account registered successfully',
      token,
      user: newUser,
      salonId: createdSalonId
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: 'Server error during registration' });
  }
};

exports.login = async (req, res) => {
  try {
    const db = getDB();
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const isMatch = bcrypt.compareSync(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = generateToken(user);

    // If salon owner, also return salon info
    let ownedSalon = null;
    if (user.role === 'SALON_OWNER') {
      ownedSalon = db.prepare('SELECT * FROM salons WHERE owner_id = ?').get(user.id);
    }

    const userPayload = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      avatar: user.avatar
    };

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: userPayload,
      salon: ownedSalon
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
};

exports.getMe = async (req, res) => {
  try {
    const db = getDB();
    const user = db.prepare('SELECT id, name, email, role, phone, avatar, created_at FROM users WHERE id = ?').get(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    let ownedSalon = null;
    if (user.role === 'SALON_OWNER') {
      ownedSalon = db.prepare('SELECT * FROM salons WHERE owner_id = ?').get(user.id);
    }

    res.json({
      success: true,
      user,
      salon: ownedSalon
    });
  } catch (error) {
    console.error('GetMe error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve profile' });
  }
};
