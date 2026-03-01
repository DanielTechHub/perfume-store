const validateContact = (req, res, next) => {
  const { name, email, message } = req.body;
  const errors = [];

  if (!name || name.trim().length < 2) errors.push('Name must be at least 2 characters.');
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Valid email is required.');
  if (!message || message.trim().length < 10) errors.push('Message must be at least 10 characters.');

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }
  next();
};

const validateOrder = (req, res, next) => {
  const { items, customer, shipping } = req.body;
  const errors = [];

  if (!items || !Array.isArray(items) || items.length === 0) errors.push('Order must contain at least one item.');
  if (!customer || !customer.name || !customer.email) errors.push('Customer name and email are required.');
  if (!shipping || !shipping.address) errors.push('Shipping address is required.');

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }
  next();
};

module.exports = { validateContact, validateOrder };
