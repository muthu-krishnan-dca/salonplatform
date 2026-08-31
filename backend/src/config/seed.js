const { initDB } = require('./db');
const bcrypt = require('bcryptjs');

async function seedDatabase() {
  console.log('Seeding Salon Platform database...');
  const db = await initDB();

  // Check if data already exists
  const existingUsers = db.prepare('SELECT count(*) as count FROM users').get();
  if (existingUsers && existingUsers.count > 0) {
    console.log('Database already has data. Skipping seed.');
    return;
  }

  const salt = bcrypt.genSaltSync(10);
  const adminPassword = bcrypt.hashSync('admin123', salt);
  const ownerPassword = bcrypt.hashSync('owner123', salt);
  const customerPassword = bcrypt.hashSync('customer123', salt);

  // 1. Users
  const insertUser = db.prepare(`
    INSERT INTO users (name, email, password_hash, role, phone, avatar)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  // Admin
  const adminId = insertUser.run(
    'Platform Admin',
    'admin@salonplatform.com',
    adminPassword,
    'ADMIN',
    '+91 9876543210',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
  ).lastInsertRowid;

  // Salon Owners
  const owner1Id = insertUser.run(
    'Karthik Raja',
    'karthik@luxevelvet.com',
    ownerPassword,
    'SALON_OWNER',
    '+91 9840112233',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
  ).lastInsertRowid;

  const owner2Id = insertUser.run(
    'Priya Sundaram',
    'priya@glamaurastudio.com',
    ownerPassword,
    'SALON_OWNER',
    '+91 9840223344',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80'
  ).lastInsertRowid;

  const owner3Id = insertUser.run(
    'Anand Kumar',
    'anand@urbanedgesalon.com',
    ownerPassword,
    'SALON_OWNER',
    '+91 9840334455',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80'
  ).lastInsertRowid;

  // Demo Customers
  const customer1Id = insertUser.run(
    'Rahul Sharma',
    'customer@demo.com',
    customerPassword,
    'CUSTOMER',
    '+91 9790112233',
    'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80'
  ).lastInsertRowid;

  const customer2Id = insertUser.run(
    'Deepa Narayanan',
    'deepa@demo.com',
    customerPassword,
    'CUSTOMER',
    '+91 9790223344',
    'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80'
  ).lastInsertRowid;

  // 2. Salons
  const insertSalon = db.prepare(`
    INSERT INTO salons (owner_id, name, slug, tagline, description, address, city, state, zip_code, phone, email, banner_image, logo_image, rating, review_count, open_time, close_time, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const salon1Id = insertSalon.run(
    owner1Id,
    'Luxe Velvet Hair & Spa Lounge',
    'luxe-velvet-chennai',
    'Premium Haircuts, Organic Facials & Luxury Spa Experiences',
    'Luxe Velvet offers state-of-the-art hair styling, scalp treatments, therapeutic massages, and luxury bridal makeovers in the heart of Nungambakkam.',
    '42, KNK Road, Nungambakkam',
    'Chennai',
    'Tamil Nadu',
    '600034',
    '+91 44 2822 4455',
    'booking@luxevelvet.com',
    'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1200&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=200&auto=format&fit=crop&q=80',
    4.9,
    148,
    '09:00',
    '21:00',
    'ACTIVE'
  ).lastInsertRowid;

  const salon2Id = insertSalon.run(
    owner2Id,
    'GlamAura Unisex Studio & Bridal Lounge',
    'glamaura-coimbatore',
    'High-Fashion Styling, Keratin & Bespoke Bridal Artistry',
    'Step into Coimbatore premier salon destination for signature haircuts, HD makeup, hydra-facials, and relaxing spa sessions crafted by celebrity stylists.',
    '15, Race Course Road',
    'Coimbatore',
    'Tamil Nadu',
    '641018',
    '+91 422 245 8899',
    'hello@glamaurastudio.com',
    'https://images.unsplash.com/photo-1633681926022-84c23e8cb2d6?w=1200&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1562322140-8baeececf3df?w=200&auto=format&fit=crop&q=80',
    4.8,
    92,
    '09:30',
    '20:30',
    'ACTIVE'
  ).lastInsertRowid;

  const salon3Id = insertSalon.run(
    owner3Id,
    'Urban Edge Grooming & Spa Bar',
    'urban-edge-bangalore',
    'Precision Barbering, Beard Sculpting & Deep Tissue Therapy',
    'Specialized in modern fade cuts, precision beard trimming, skin rejuvenation, and detox head massages for urban trendsetters.',
    '88, 100ft Road, Indiranagar',
    'Bangalore',
    'Karnataka',
    '560038',
    '+91 80 4123 9900',
    'contact@urbanedgesalon.com',
    'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=1200&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=200&auto=format&fit=crop&q=80',
    4.7,
    115,
    '09:00',
    '21:30',
    'ACTIVE'
  ).lastInsertRowid;

  // 3. Services
  const insertService = db.prepare(`
    INSERT INTO services (salon_id, name, category, description, price, duration_mins, is_active, image_url)
    VALUES (?, ?, ?, ?, ?, ?, 1, ?)
  `);

  // Salon 1 Services
  const s1 = insertService.run(salon1Id, 'Signature Precision Haircut & Styling', 'Haircut', 'Consultation, luxury hair wash, precision cut, blow dry & styling', 650, 45, 'https://images.unsplash.com/photo-1562322140-8baeececf3df?w=400&auto=format&fit=crop&q=80').lastInsertRowid;
  const s2 = insertService.run(salon1Id, 'Detox Scalp Spa & Head Massage', 'Spa & Massage', 'Ayurvedic oils, steam therapy, acupressure neck & shoulder massage', 1200, 60, 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=400&auto=format&fit=crop&q=80').lastInsertRowid;
  const s3 = insertService.run(salon1Id, 'Hydra Glow Deep Facial', 'Facial & Skin', 'Non-invasive multi-step treatment combining cleansing, exfoliation & intense hydration', 2200, 60, 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=400&auto=format&fit=crop&q=80').lastInsertRowid;
  const s4 = insertService.run(salon1Id, 'Royal Keratin Hair Treatment', 'Hair Styling & Color', 'Frizz-free silky smooth keratin infusion lasting up to 4 months', 4500, 90, 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400&auto=format&fit=crop&q=80').lastInsertRowid;
  const s5 = insertService.run(salon1Id, 'Executive Beard Sculpt & Hot Towel Shave', 'Beard & Shave', 'Beard shaping, organic oil conditioning, and soothing hot towel wrap', 400, 30, 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=400&auto=format&fit=crop&q=80').lastInsertRowid;

  // Salon 2 Services
  const s6 = insertService.run(salon2Id, 'Classic Layers & Styling', 'Haircut', 'Layered styling with Moroccan oil wash & blast dry', 550, 45, 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&auto=format&fit=crop&q=80').lastInsertRowid;
  const s7 = insertService.run(salon2Id, 'Gold Radiance Bridal Facial', 'Facial & Skin', '24K gold foil infused radiance therapy for bridal & celebration glow', 2800, 75, 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=400&auto=format&fit=crop&q=80').lastInsertRowid;
  const s8 = insertService.run(salon2Id, 'Full Body Aromatherapy Massage', 'Spa & Massage', 'Swedish massage with natural lavender and sandalwood essential oils', 2500, 75, 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=400&auto=format&fit=crop&q=80').lastInsertRowid;
  const s9 = insertService.run(salon2Id, 'Gel Nail Art & Luxury Pedicure', 'Nails & Pedicure', 'Foot exfoliation, cuticle care, reflexology massage and custom nail art', 1100, 50, 'https://images.unsplash.com/photo-1632345031435-8727f6897d53?w=400&auto=format&fit=crop&q=80').lastInsertRowid;

  // Salon 3 Services
  const s10 = insertService.run(salon3Id, 'Skin Fade & Modern Textured Crop', 'Haircut', 'Zero fade, clipper artistry, texture clay finish', 500, 30, 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=400&auto=format&fit=crop&q=80').lastInsertRowid;
  const s11 = insertService.run(salon3Id, 'Beard Charcoal Detox & Lineup', 'Beard & Shave', 'Activated charcoal mask, straight razor alignment, beard serum', 450, 30, 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=400&auto=format&fit=crop&q=80').lastInsertRowid;
  const s12 = insertService.run(salon3Id, 'Deep Tissue Muscle Relief', 'Spa & Massage', 'Intense upper back, shoulder & cervical tension release', 1800, 60, 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=400&auto=format&fit=crop&q=80').lastInsertRowid;

  // 4. Stylists
  const insertStylist = db.prepare(`
    INSERT INTO stylists (salon_id, name, title, bio, photo_url, experience_years, rating, is_active, start_time, end_time)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
  `);

  const insertStylistService = db.prepare(`
    INSERT OR IGNORE INTO stylist_services (stylist_id, service_id) VALUES (?, ?)
  `);

  const sty1 = insertStylist.run(salon1Id, 'David Johnson', 'Creative Director & Master Stylist', 'Over 8 years sculpting high-fashion hairstyles and advanced balayage colors.', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80', 8, 4.95, '09:00', '19:00').lastInsertRowid;
  const sty2 = insertStylist.run(salon1Id, 'Aarthi Menon', 'Senior Aesthetician & Skin Specialist', 'Expert in therapeutic skincare, anti-aging rituals, and hydra treatments.', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80', 6, 4.90, '10:00', '20:00').lastInsertRowid;
  const sty3 = insertStylist.run(salon1Id, 'Suresh Babu', 'Senior Grooming Artist', 'Precision master for beard detailing, fades, and relaxing scalp therapies.', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80', 5, 4.85, '09:30', '18:30').lastInsertRowid;

  [s1, s4, s5].forEach(sid => insertStylistService.run(sty1, sid));
  [s2, s3].forEach(sid => insertStylistService.run(sty2, sid));
  [s1, s2, s5].forEach(sid => insertStylistService.run(sty3, sid));

  const sty4 = insertStylist.run(salon2Id, 'Kavitha Ramesh', 'Lead Bridal Artist & Hair Guru', 'Specialist in haute couture bridal updos and glow facials.', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80', 7, 4.92, '09:30', '19:30').lastInsertRowid;
  const sty5 = insertStylist.run(salon2Id, 'Manoj Raj', 'Spa & Wellness Therapist', 'Certified in Swedish massage and reflexology treatments.', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80', 4, 4.88, '10:00', '20:00').lastInsertRowid;

  [s6, s7, s9].forEach(sid => insertStylistService.run(sty4, sid));
  [s8, s9].forEach(sid => insertStylistService.run(sty5, sid));

  const sty6 = insertStylist.run(salon3Id, 'Vikram Seth', 'Master Barber & Texture Specialist', 'Urban fade expert with international grooming certifications.', 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&auto=format&fit=crop&q=80', 6, 4.90, '09:00', '20:00').lastInsertRowid;
  [s10, s11, s12].forEach(sid => insertStylistService.run(sty6, sid));

  // 5. Sample Bookings
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const insertBooking = db.prepare(`
    INSERT INTO bookings (booking_number, customer_id, salon_id, stylist_id, service_id, booking_date, start_time, end_time, total_amount, status, payment_status, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertBooking.run(
    'BK-' + Math.floor(100000 + Math.random() * 900000),
    customer1Id,
    salon1Id,
    sty1,
    s1,
    today,
    '11:00',
    '11:45',
    650,
    'CONFIRMED',
    'PAID_AT_SALON',
    'Looking forward to clean side fade.'
  );

  insertBooking.run(
    'BK-' + Math.floor(100000 + Math.random() * 900000),
    customer2Id,
    salon1Id,
    sty2,
    s3,
    tomorrow,
    '14:00',
    '15:00',
    2200,
    'CONFIRMED',
    'PAID_ONLINE',
    'Hydra facial before wedding event.'
  );

  console.log('Database seeded successfully with demo users, salons, stylists, services and bookings!');
}

if (require.main === module) {
  seedDatabase().catch(console.error);
}

module.exports = seedDatabase;
