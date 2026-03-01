const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const readFile = (file) => {
  if (!fs.existsSync(file)) return [];
  return JSON.parse(fs.readFileSync(file, 'utf8') || '[]');
};

// GET /api/stats - Dashboard statistics (admin)
router.get('/', require('../middleware/auth'), (req, res) => {
  try {
    const products = readFile(path.join(__dirname, '../data/products.json'));
    const orders = readFile(path.join(__dirname, '../data/orders.json'));
    const contacts = readFile(path.join(__dirname, '../data/contacts.json'));
    const newsletter = readFile(path.join(__dirname, '../data/newsletter.json'));

    const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);
    const pendingOrders = orders.filter(o => o.status === 'pending').length;
    const completedOrders = orders.filter(o => o.status === 'completed').length;
    const unreadMessages = contacts.filter(c => c.status === 'unread').length;

    // Sales by month (last 6 months)
    const monthlySales = {};
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = d.toLocaleString('default', { month: 'short', year: '2-digit' });
      monthlySales[key] = 0;
    }
    orders.forEach(order => {
      const d = new Date(order.createdAt);
      const key = d.toLocaleString('default', { month: 'short', year: '2-digit' });
      if (monthlySales.hasOwnProperty(key)) {
        monthlySales[key] += order.total || 0;
      }
    });

    // Recent orders
    const recentOrders = orders.slice(-5).reverse();

    res.json({
      success: true,
      data: {
        totals: {
          products: products.length,
          orders: orders.length,
          revenue: totalRevenue,
          contacts: contacts.length,
          subscribers: newsletter.length,
          pendingOrders,
          completedOrders,
          unreadMessages
        },
        monthlySales,
        recentOrders
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

module.exports = router;
