/* ═══════════════════════════════════════════════════
   MAIN.JS — Global JavaScript
   Navbar, Dark Mode, Animations, Utils
═══════════════════════════════════════════════════ */

const API_BASE = '/api';

// ─── DOM Ready ──────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initNavbar();
  initScrollAnimations();
  initBackToTop();
  initHeroParticles();
  updateCartBadge();
});

// ─── Theme / Dark Mode ──────────────────────────────
function initTheme() {
  const saved = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  const btn = document.getElementById('themeToggle');
  if (btn) {
    btn.innerHTML = saved === 'dark' ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
    btn.addEventListener('click', toggleTheme);
  }
}
function toggleTheme() {
  const cur = document.documentElement.getAttribute('data-theme');
  const next = cur === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
  const btn = document.getElementById('themeToggle');
  if (btn) btn.innerHTML = next === 'dark' ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
}

// ─── Navbar ─────────────────────────────────────────
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');
  const mobileOverlay = document.querySelector('.mobile-menu-overlay');
  const mobileClose = document.querySelector('.mobile-menu-close');
  const searchToggle = document.getElementById('searchToggle');
  const searchBar = document.querySelector('.search-bar');

  // Scroll Effect
  window.addEventListener('scroll', () => {
    if (navbar) {
      navbar.classList.toggle('scrolled', window.scrollY > 50);
    }
  });

  // Hamburger
  if (hamburger) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      mobileMenu?.classList.toggle('open');
      mobileOverlay?.classList.toggle('open');
      document.body.style.overflow = mobileMenu?.classList.contains('open') ? 'hidden' : '';
    });
  }
  const closeMobile = () => {
    hamburger?.classList.remove('active');
    mobileMenu?.classList.remove('open');
    mobileOverlay?.classList.remove('open');
    document.body.style.overflow = '';
  };
  mobileClose?.addEventListener('click', closeMobile);
  mobileOverlay?.addEventListener('click', closeMobile);

  // Active Nav Link
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link, .mobile-nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  // Search Toggle
  if (searchToggle && searchBar) {
    searchToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      searchBar.classList.toggle('open');
      if (searchBar.classList.contains('open')) {
        searchBar.querySelector('input')?.focus();
      }
    });
    document.addEventListener('click', (e) => {
      if (!searchBar.contains(e.target) && e.target !== searchToggle) {
        searchBar.classList.remove('open');
      }
    });
    // Search form submit
    const searchForm = searchBar.querySelector('form');
    searchForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = searchBar.querySelector('input')?.value.trim();
      if (q) window.location.href = `shop.html?search=${encodeURIComponent(q)}`;
    });
  }

  // Cart icon link
  const cartIcon = document.getElementById('cartIcon');
  if (cartIcon) cartIcon.addEventListener('click', () => window.location.href = 'cart.html');
}

// ─── Scroll Animations ─────────────────────────────
function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.fade-in, .fade-in-left, .fade-in-right').forEach(el => observer.observe(el));
}

// ─── Back To Top ────────────────────────────────────
function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;
  window.addEventListener('scroll', () => btn.classList.toggle('visible', window.scrollY > 400));
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// ─── Hero Particles ─────────────────────────────────
function initHeroParticles() {
  const container = document.querySelector('.hero-particles');
  if (!container) return;
  for (let i = 0; i < 15; i++) {
    const p = document.createElement('div');
    p.classList.add('particle');
    const size = Math.random() * 6 + 2;
    p.style.cssText = `
      left: ${Math.random() * 100}%;
      width: ${size}px;
      height: ${size}px;
      animation-duration: ${Math.random() * 15 + 10}s;
      animation-delay: ${Math.random() * 8}s;
    `;
    container.appendChild(p);
  }
}

// ─── Toast Notifications ────────────────────────────
function showToast(message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  const icons = { success: 'fa-circle-check', error: 'fa-circle-xmark', info: 'fa-circle-info' };
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}"></i><p>${message}</p>`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

// ─── Cart Badge ─────────────────────────────────────
function updateCartBadge() {
  const badge = document.querySelector('.cart-count');
  if (!badge) return;
  const cart = getCart();
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  badge.textContent = count;
  badge.style.display = count > 0 ? 'flex' : 'none';
}

// ─── Cart Helpers ────────────────────────────────────
function getCart() {
  try { return JSON.parse(localStorage.getItem('luxe_cart') || '[]'); } catch { return []; }
}
function saveCart(cart) {
  localStorage.setItem('luxe_cart', JSON.stringify(cart));
  updateCartBadge();
}
function addToCart(product, qty = 1, size = '50ml') {
  const cart = getCart();
  const key = `${product.id}_${size}`;
  const existing = cart.find(i => i.key === key);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ key, id: product.id, name: product.name, brand: product.brand, price: product.price, image: product.image, size, qty });
  }
  saveCart(cart);
  showToast(`"${product.name}" added to cart!`, 'success');
}
function removeFromCart(key) {
  const cart = getCart().filter(i => i.key !== key);
  saveCart(cart);
}

// ─── Wishlist Helpers ────────────────────────────────
function getWishlist() {
  try { return JSON.parse(localStorage.getItem('luxe_wishlist') || '[]'); } catch { return []; }
}
function toggleWishlist(product) {
  let wishlist = getWishlist();
  const idx = wishlist.findIndex(p => p.id === product.id);
  if (idx > -1) {
    wishlist.splice(idx, 1);
    showToast(`"${product.name}" removed from wishlist.`, 'info');
  } else {
    wishlist.push({ id: product.id, name: product.name, price: product.price, image: product.image });
    showToast(`"${product.name}" added to wishlist!`, 'success');
  }
  localStorage.setItem('luxe_wishlist', JSON.stringify(wishlist));
  return wishlist.findIndex(p => p.id === product.id) === -1 ? false : true;
}
function isWishlisted(id) {
  return getWishlist().some(p => p.id === id);
}

// ─── Format Price ─────────────────────────────────
function formatPrice(n) {
  return '₦' + Number(n).toLocaleString('en-NG');
}

// ─── Stars HTML ───────────────────────────────────
function starsHTML(rating) {
  let html = '<div class="stars">';
  for (let i = 1; i <= 5; i++) {
    if (i <= Math.floor(rating)) html += '<i class="fa-solid fa-star"></i>';
    else if (i - rating < 1) html += '<i class="fa-solid fa-star-half-stroke"></i>';
    else html += '<i class="fa-regular fa-star"></i>';
  }
  html += '</div>';
  return html;
}

// ─── Discount % ──────────────────────────────────
function discountPct(orig, curr) {
  if (!orig || orig <= curr) return 0;
  return Math.round((1 - curr / orig) * 100);
}

// ─── Smooth Scroll to Section ─────────────────────
document.querySelectorAll('.scroll-indicator').forEach(el => {
  el.addEventListener('click', () => {
    const next = document.querySelector('.hero + *');
    next?.scrollIntoView({ behavior: 'smooth' });
  });
});

// ─── Newsletter Form ─────────────────────────────
const newsletterForm = document.getElementById('newsletterForm');
if (newsletterForm) {
  newsletterForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = newsletterForm.querySelector('input[type="email"]')?.value;
    if (!email) return;
    try {
      const res = await fetch(`${API_BASE}/contact/newsletter`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      showToast(data.message || 'Subscribed successfully!', data.success ? 'success' : 'error');
      if (data.success) newsletterForm.reset();
    } catch {
      showToast('Subscription failed. Please try again.', 'error');
    }
  });
}

// ─── Expose globals ──────────────────────────────
window.LuxeApp = { addToCart, removeFromCart, getCart, saveCart, toggleWishlist, isWishlisted, formatPrice, starsHTML, discountPct, showToast, updateCartBadge, API_BASE };
