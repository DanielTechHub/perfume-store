# 🌸 Luxe Parfums — Luxury Perfume E-Commerce Website

A complete, fully responsive luxury perfume e-commerce website with full-stack frontend + backend code.

---

## 📦 Project Structure

```
perfume-website/
├── public/                  # Frontend (served statically)
│   ├── index.html           # Homepage
│   ├── shop.html            # Shop / Product Listing
│   ├── product.html         # Single Product Detail
│   ├── cart.html            # Shopping Cart
│   ├── checkout.html        # Checkout
│   ├── contact.html         # Contact Page
│   ├── admin/
│   │   ├── login.html       # Admin Login
│   │   └── dashboard.html   # Admin Dashboard
│   ├── css/
│   │   ├── main.css         # Global styles, variables, reset
│   │   ├── navbar.css       # Navigation styles
│   │   ├── hero.css         # Hero section styles
│   │   ├── products.css     # Product cards & shop styles
│   │   ├── cart.css         # Cart & checkout styles
│   │   ├── contact.css      # Contact page styles
│   │   └── admin.css        # Admin dashboard styles
│   └── js/
│       ├── main.js          # Global: navbar, dark mode, utils
│       ├── products.js      # Product loading, filtering, sorting
│       ├── cart.js          # Cart management
│       ├── checkout.js      # Checkout form logic
│       ├── contact.js       # Contact form & FAQ
│       └── admin.js         # Admin dashboard logic
├── data/                    # JSON data files (database)
│   ├── products.json        # 12 premium perfume products
│   ├── orders.json          # Customer orders
│   ├── contacts.json        # Contact form submissions
│   ├── newsletter.json      # Newsletter subscribers
│   └── users.json           # Admin users
├── routes/                  # Express route handlers
│   ├── products.js          # Product CRUD API
│   ├── orders.js            # Order management API
│   ├── contact.js           # Contact form API
│   ├── auth.js              # Authentication API
│   └── stats.js             # Dashboard statistics API
├── middleware/
│   ├── auth.js              # JWT authentication middleware
│   ├── errorHandler.js      # Global error handler
│   └── validator.js         # Input validation
├── server.js                # Main Express server
├── package.json
├── .env                     # Environment variables (edit this!)
├── .env.example             # Environment template
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js v16+ (https://nodejs.org)
- npm v8+

### Installation

```bash
# 1. Navigate to the project directory
cd perfume-website

# 2. Install dependencies
npm install

# 3. Configure environment (optional)
# Edit .env file with your actual email credentials

# 4. Start the server
npm start

# For development (auto-restart on changes):
npm run dev
```

### Access the Website
Open your browser and go to: **http://localhost:3000**

---

## 🔑 Admin Panel

- **URL:** http://localhost:3000/admin/login.html
- **Email:** mosesdanielngbede001@gmail.com
- **Password:** admin123

> ⚠️ **Change the admin password** in `.env` before deploying to production!

---

## 📧 Email Setup (Optional)

To enable email notifications for contact form submissions:

1. Enable **2-Step Verification** on your Gmail account
2. Go to Google Account → Security → App Passwords
3. Generate an App Password for "Mail"
4. Add it to `.env`:

```env
EMAIL_PASS=your_generated_app_password
```

---

## 🌐 API Endpoints

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | Get all products (with filters) |
| GET | `/api/products/:id` | Get single product |
| POST | `/api/products` | Add product (admin) |
| PUT | `/api/products/:id` | Update product (admin) |
| DELETE | `/api/products/:id` | Delete product (admin) |

**Query Parameters:**
- `category` - men / women / unisex
- `search` - text search
- `minPrice`, `maxPrice` - price filter
- `sort` - price_asc / price_desc / rating / popular / newest
- `featured` - true/false
- `bestSeller` - true/false
- `page`, `limit` - pagination

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/orders` | Create order |
| GET | `/api/orders` | Get all orders (admin) |
| GET | `/api/orders/:id` | Get order by ID |
| PUT | `/api/orders/:id/status` | Update order status (admin) |

### Contact
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/contact` | Submit contact form |
| GET | `/api/contact` | Get all messages (admin) |
| POST | `/api/contact/newsletter` | Newsletter subscribe |

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Admin login |
| POST | `/api/auth/verify` | Verify JWT token |

### Statistics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/stats` | Dashboard stats (admin) |

---

## 🎨 Design System

| Variable | Value | Usage |
|----------|-------|-------|
| `--primary` | `#c8963e` | Gold accent |
| `--secondary` | `#1a1a2e` | Deep navy |
| `--dark` | `#0f0f1a` | Background |
| `--light` | `#f8f4ef` | Cream |
| `--font-heading` | Playfair Display | Headings |
| `--font-body` | Poppins | Body text |

---

## ✨ Features

### Frontend
- ✅ Luxury design (Tom Ford / Chanel aesthetic)
- ✅ Dark/Light mode toggle
- ✅ Fully responsive (mobile, tablet, desktop)
- ✅ Animated hero with floating particles
- ✅ Product cards with glass-morphism
- ✅ Quick view modal
- ✅ Shopping cart (localStorage)
- ✅ Wishlist
- ✅ Product filtering & sorting
- ✅ Checkout with step indicator
- ✅ Multiple payment options
- ✅ Toast notifications
- ✅ Scroll animations
- ✅ Admin dashboard with charts

### Backend
- ✅ RESTful API (Express.js)
- ✅ JSON file database
- ✅ JWT authentication
- ✅ Email notifications (nodemailer)
- ✅ Input validation
- ✅ Rate limiting
- ✅ Security headers (helmet)
- ✅ CORS configuration
- ✅ Request logging (morgan)
- ✅ Error handling middleware

---

## 💰 Sample Products (12 luxury fragrances)

| # | Name | Category | Price |
|---|------|----------|-------|
| 1 | Midnight Oud | Men | ₦45,000 |
| 2 | Rose Éternelle | Women | ₦38,000 |
| 3 | Velvet Noir | Unisex | ₦52,000 |
| 4 | Citrus Bloom | Women | ₦29,000 |
| 5 | Cedar & Amber | Men | ₦41,000 |
| 6 | Oriental Musk | Unisex | ₦35,000 |
| 7 | La Femme | Women | ₦48,000 |
| 8 | Black Intense | Men | ₦55,000 |
| 9 | Floral Fantasy | Women | ₦32,000 |
| 10 | Aqua Marine | Men | ₦36,000 |
| 11 | Sensual Vanilla | Unisex | ₦42,000 |
| 12 | Royal Oud | Men | ₦60,000 |

---

## 📞 Contact Information

- **Email:** mosesdanielngbede001@gmail.com
- **Phone:** 08082747239
- **Location:** Lagos, Nigeria

---

## 🚀 Deployment

### Deploy to Railway / Render / Heroku

```bash
# Build step (none needed - no build required)
# Start command:
node server.js

# Environment variables to set:
PORT=3000
NODE_ENV=production
JWT_SECRET=your_production_secret_here
ADMIN_EMAIL=mosesdanielngbede001@gmail.com
ADMIN_PASSWORD=your_strong_password_here
EMAIL_USER=mosesdanielngbede001@gmail.com
EMAIL_PASS=your_gmail_app_password
```

---

## 📄 License

© 2024 Luxe Parfums. All rights reserved.

Built with ❤️ in Nigeria
