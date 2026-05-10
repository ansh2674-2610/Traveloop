const express = require('express');
const cors = require('cors');
require('dotenv').config();
const createTables = require('./config/schema');
const seedData = require('./config/seed');
const authRoutes = require('./routes/auth');
const packageRoutes = require('./routes/packages');
const bookingRoutes = require('./routes/bookings');
const userRoutes = require('./routes/users');
const analyticsRoutes = require('./routes/analytics');
const invoiceRoutes = require('./routes/invoices');
const destinationRoutes = require('./routes/destinations');
const reviewRoutes = require('./routes/reviews');
const recommendRoutes = require('./routes/recommendations');
const app = express();
const PORT = process.env.PORT || 5000;
app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/packages', packageRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/users', userRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/destinations', destinationRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/recommendations', recommendRoutes);
app.get('/', (req, res) => {
  res.json({ message: 'TravelLoop API is running', status: 'ok' });
});
const startServer = async () => {
  try {
    await createTables();
    await seedData();
    app.listen(PORT, () => {
      console.log(`TravelLoop server running on http:
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
};
startServer();
