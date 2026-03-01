const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const ordersFile = path.join(__dirname, '../data/orders.json');

const readOrders = () => {
  if (!fs.existsSync(ordersFile)) return [];
  const data = fs.readFileSync(ordersFile, 'utf8');
  return JSON.parse(data || '[]');
};

const writeOrders = (orders) => {
  fs.writeFileSync(ordersFile, JSON.stringify(orders, null, 2));
};

// GET /api/orders - All orders (admin)
router.get('/', require('../middleware/auth'), (req, res) => {
  try {
    const orders = readOrders();
    res.json({ success: true, data: orders, total: orders.length });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/orders/:id
router.get('/:id', (req, res) => {
  try {
    const orders = readOrders();
    const order = orders.find(o => o.id === req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: order });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/orders - Create new order
router.post('/', (req, res) => {
  try {
    const orders = readOrders();
    const { items, customer, shipping, payment, subtotal, shippingCost, tax, total } = req.body;

    if (!items || !customer || !shipping) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const newOrder = {
      id: 'ORD-' + uuidv4().slice(0, 8).toUpperCase(),
      items,
      customer,
      shipping,
      payment: payment || { method: 'card' },
      subtotal: subtotal || 0,
      shippingCost: shippingCost || 0,
      tax: tax || 0,
      total: total || 0,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    orders.push(newOrder);
    writeOrders(orders);

    res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      data: { orderId: newOrder.id, order: newOrder }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// PUT /api/orders/:id/status - Update order status (admin)
router.put('/:id/status', require('../middleware/auth'), (req, res) => {
  try {
    const orders = readOrders();
    const index = orders.findIndex(o => o.id === req.params.id);
    if (index === -1) return res.status(404).json({ success: false, message: 'Order not found' });

    orders[index].status = req.body.status;
    orders[index].updatedAt = new Date().toISOString();
    writeOrders(orders);

    res.json({ success: true, data: orders[index] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
