const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const productsFile = path.join(__dirname, '../data/products.json');

const readProducts = () => {
  const data = fs.readFileSync(productsFile, 'utf8');
  return JSON.parse(data);
};

const writeProducts = (products) => {
  fs.writeFileSync(productsFile, JSON.stringify(products, null, 2));
};

// GET /api/products - Get all products with optional filters
router.get('/', (req, res) => {
  try {
    let products = readProducts();
    const { category, minPrice, maxPrice, sort, search, featured, bestSeller, page = 1, limit = 12 } = req.query;

    if (category && category !== 'all') {
      products = products.filter(p => p.category === category);
    }
    if (minPrice) products = products.filter(p => p.price >= Number(minPrice));
    if (maxPrice) products = products.filter(p => p.price <= Number(maxPrice));
    if (featured === 'true') products = products.filter(p => p.featured);
    if (bestSeller === 'true') products = products.filter(p => p.bestSeller);
    if (search) {
      const q = search.toLowerCase();
      products = products.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.tags.some(t => t.includes(q))
      );
    }

    if (sort === 'price_asc') products.sort((a, b) => a.price - b.price);
    else if (sort === 'price_desc') products.sort((a, b) => b.price - a.price);
    else if (sort === 'rating') products.sort((a, b) => b.rating - a.rating);
    else if (sort === 'newest') products.sort((a, b) => (b.new ? 1 : 0) - (a.new ? 1 : 0));
    else if (sort === 'popular') products.sort((a, b) => b.reviews - a.reviews);

    const total = products.length;
    const startIndex = (Number(page) - 1) * Number(limit);
    const paginated = products.slice(startIndex, startIndex + Number(limit));

    res.json({
      success: true,
      data: paginated,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// GET /api/products/:id
router.get('/:id', (req, res) => {
  try {
    const products = readProducts();
    const product = products.find(p => p.id === req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, data: product });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/products (Admin only)
router.post('/', require('../middleware/auth'), (req, res) => {
  try {
    const products = readProducts();
    const newProduct = {
      id: String(Date.now()),
      ...req.body,
      createdAt: new Date().toISOString()
    };
    products.push(newProduct);
    writeProducts(products);
    res.status(201).json({ success: true, data: newProduct });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/products/:id (Admin only)
router.put('/:id', require('../middleware/auth'), (req, res) => {
  try {
    const products = readProducts();
    const index = products.findIndex(p => p.id === req.params.id);
    if (index === -1) return res.status(404).json({ success: false, message: 'Product not found' });
    products[index] = { ...products[index], ...req.body, updatedAt: new Date().toISOString() };
    writeProducts(products);
    res.json({ success: true, data: products[index] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// DELETE /api/products/:id (Admin only)
router.delete('/:id', require('../middleware/auth'), (req, res) => {
  try {
    let products = readProducts();
    const index = products.findIndex(p => p.id === req.params.id);
    if (index === -1) return res.status(404).json({ success: false, message: 'Product not found' });
    products.splice(index, 1);
    writeProducts(products);
    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
