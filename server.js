require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const morgan = require('morgan');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Security & Middleware ────────────────────────────────────────────────────
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(morgan('dev'));
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));

// ─── Rate Limiting ────────────────────────────────────────────────────────────
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  message: { success: false, message: 'Too many requests. Please try again later.' }
});
app.use('/api/', apiLimiter);

// ─── Serve Static Frontend ────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, 'public')));

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/products', require('./routes/products'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/contact', require('./routes/contact'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/stats', require('./routes/stats'));

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Luxe Parfums API is running!',
    version: '1.0.0',
    contact: {
      email: process.env.CONTACT_EMAIL || 'mosesdanielngbede001@gmail.com',
      phone: process.env.CONTACT_PHONE || '08082747239'
    },
    timestamp: new Date().toISOString()
  });
});

// ─── Catch-all: Serve Frontend ────────────────────────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ─── Error Handler ────────────────────────────────────────────────────────────
app.use(require('./middleware/errorHandler'));

// ─── Start Server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log('\n╔══════════════════════════════════════════════╗');
  console.log('║     🌸 LUXE PARFUMS SERVER STARTED 🌸        ║');
  console.log('╠══════════════════════════════════════════════╣');
  console.log(`║  🚀 Running at: http://localhost:${PORT}         ║`);
  console.log(`║  📧 Email: mosesdanielngbede001@gmail.com    ║`);
  console.log(`║  📞 Phone: 08082747239                       ║`);
  console.log(`║  🌍 Environment: ${process.env.NODE_ENV || 'development'}              ║`);
  console.log('╚══════════════════════════════════════════════╝\n');
});

module.exports = app;
