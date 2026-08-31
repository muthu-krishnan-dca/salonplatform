const { initDB, getDB } = require('./src/config/db');

async function fixEmptySalons() {
  await initDB();
  const db = getDB();

  const emptySalons = db.prepare(`
    SELECT s.id, s.name, s.owner_id, u.name as owner_name
    FROM salons s
    LEFT JOIN users u ON s.owner_id = u.id
    WHERE (SELECT COUNT(*) FROM services WHERE salon_id = s.id) = 0
  `).all();

  console.log(`Found ${emptySalons.length} salons without services.`);

  for (const s of emptySalons) {
    console.log(`Adding starter services and stylist for salon: ${s.name} (ID: ${s.id})`);

    const insertService = db.prepare(`
      INSERT INTO services (salon_id, name, category, price, duration_mins, description, image_url)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const s1 = insertService.run(
      s.id,
      'Signature Haircut & Styling',
      'Haircut',
      400,
      30,
      'Precision scissor cut, hair wash, blow dry & styling.',
      'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=400&auto=format&fit=crop&q=80'
    );
    const s2 = insertService.run(
      s.id,
      'Executive Beard Sculpting & Shave',
      'Beard & Shave',
      250,
      25,
      'Hot towel treatment, precision razor edging & beard oil massage.',
      'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=400&auto=format&fit=crop&q=80'
    );
    const s3 = insertService.run(
      s.id,
      'Hydra Glow Radiance Facial',
      'Facial & Skin',
      1200,
      60,
      'Deep pore cleansing, hyaluronic hydration & revitalizing facial massage.',
      'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=400&auto=format&fit=crop&q=80'
    );

    const insertStylist = db.prepare(`
      INSERT INTO stylists (salon_id, name, title, bio, rating, experience_years, start_time, end_time, photo_url)
      VALUES (?, ?, ?, ?, 4.9, 4, '09:00', '20:00', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80')
    `);
    const stylistRes = insertStylist.run(
      s.id,
      (s.owner_name || 'Senior Stylist') + ' (Master Artist)',
      'Lead Stylist & Grooming Specialist',
      'Expertise in hair styling, coloring and skincare therapy.'
    );
    const stylistId = stylistRes.lastInsertRowid;

    const insertStylistService = db.prepare(`
      INSERT INTO stylist_services (stylist_id, service_id)
      VALUES (?, ?)
    `);
    insertStylistService.run(stylistId, s1.lastInsertRowid);
    insertStylistService.run(stylistId, s2.lastInsertRowid);
    insertStylistService.run(stylistId, s3.lastInsertRowid);
  }

  console.log('Done populating starter services for all salons.');
}

fixEmptySalons();
