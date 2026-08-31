const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { initDB } = require('./config/db');
const seedDatabase = require('./config/seed');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const authRoutes = require('./routes/authRoutes');
const salonRoutes = require('./routes/salonRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const ownerRoutes = require('./routes/ownerRoutes');
const adminRoutes = require('./routes/adminRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/salons', salonRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/owner', ownerRoutes);
app.use('/api/admin', adminRoutes);

// Health Check & Documentation
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    message: 'Salon Platform Backend API is running smoothly',
    timestamp: new Date().toISOString(),
    features: [
      'Multi-role JWT Auth (Customer, Salon Owner, Admin)',
      'Double-booking Prevention Engine (Atomic DB Transaction)',
      'Real-time Stylist Slot Generation',
      'Salon Catalog & Discovery Filters'
    ]
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

async function startServer() {
  try {
    console.log('Initializing database engine...');
    await initDB();
    console.log('Running initial database seed if needed...');
    await seedDatabase();

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`===============================================`);
      console.log(`🚀 Salon Platform API Server running on port ${PORT}`);
      console.log(`🌐 Health check: http://127.0.0.1:${PORT}/api/health`);
      console.log(`===============================================`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

startServer();
