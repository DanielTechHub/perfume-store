/* ═══════════════════════════════════════════════════
   PRODUCTS.JS — Product fetch, filter, sort, render
═══════════════════════════════════════════════════ */

let allProducts = [];
let currentPage = 1;
const PRODUCTS_PER_PAGE = 9;

document.addEventListener('DOMContentLoaded', () => {
  const isShopPage = document.getElementById('productsGrid');
  const isFeaturedSection = document.getElementById('featuredProducts');
  const isBestSellers = document.getElementById('bestSellersTrack');
  const isProductDetail = document.getElementById('productDetailContainer');

  if (isShopPage) initShopPage();
  if (isFeaturedSection) loadFeaturedProducts();
  if (isBestSellers) loadBestSellers();
  if (isProductDetail) loadProductDetail();
});

// ─── Fetch Products from API ─────────────────────
async function fetchProducts(params = {}) {
  try {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${window.LuxeApp.API_BASE}/products?${query}`);
    if (!res.ok) throw new Error('API error');
    const data = await res.json();
    return data;
  } catch {
    // Fallback: use embedded data
    return { success: true, data: getFallbackProducts(params), pagination: { total: 12, page: 1, pages: 2, limit: 9 } };
  }
}

function getFallbackProducts(params = {}) {
  let products = [...FALLBACK_PRODUCTS];
  if (params.category && params.category !== 'all') products = products.filter(p => p.category === params.category);
  if (params.featured === 'true') products = products.filter(p => p.featured);
  if (params.bestSeller === 'true') products = products.filter(p => p.bestSeller);
  if (params.search) {
    const q = params.search.toLowerCase();
    products = products.filter(p => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q));
  }
  if (params.sort === 'price_asc') products.sort((a,b) => a.price - b.price);
  else if (params.sort === 'price_desc') products.sort((a,b) => b.price - a.price);
  else if (params.sort === 'rating') products.sort((a,b) => b.rating - a.rating);
  const limit = parseInt(params.limit) || 12;
  const page = parseInt(params.page) || 1;
  const start = (page - 1) * limit;
  return products.slice(start, start + limit);
}

// ─── Product Card HTML ───────────────────────────
function productCardHTML(p) {
  const discount = window.LuxeApp.discountPct(p.originalPrice, p.price);
  const wishlisted = window.LuxeApp.isWishlisted(p.id);
  return `
    <div class="product-card" data-id="${p.id}">
      <div class="product-img-wrap">
        <img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1594035910387-fea47794261f?w=600'">
        <div class="product-badges">
          ${p.new ? '<span class="badge badge-new">New</span>' : ''}
          ${p.bestSeller ? '<span class="badge badge-gold">Best Seller</span>' : ''}
          ${discount > 0 ? `<span class="badge badge-sale">-${discount}%</span>` : ''}
        </div>
        <div class="product-actions-overlay">
          <button class="product-action-btn wishlist-btn ${wishlisted ? 'wishlisted' : ''}" data-id="${p.id}" title="Wishlist">
            <i class="fa-${wishlisted ? 'solid' : 'regular'} fa-heart"></i>
          </button>
          <button class="product-action-btn quick-view-trigger" data-id="${p.id}" title="Quick View">
            <i class="fa-regular fa-eye"></i>
          </button>
        </div>
        <div class="quick-view-overlay">
          <button class="quick-view-btn quick-view-trigger" data-id="${p.id}">Quick View</button>
        </div>
      </div>
      <div class="product-info">
        <div class="product-meta">
          <span class="product-brand">${p.brand}</span>
          <span class="product-category">${p.category}</span>
        </div>
        <h3 class="product-name">${p.name}</h3>
        <div class="product-rating">
          ${window.LuxeApp.starsHTML(p.rating)}
          <span class="stars-count">(${p.reviews})</span>
        </div>
        <div class="product-price-row">
          <div>
            <span class="product-price">${window.LuxeApp.formatPrice(p.price)}</span>
            ${p.originalPrice ? `<span class="product-orig-price">${window.LuxeApp.formatPrice(p.originalPrice)}</span>` : ''}
          </div>
          <button class="add-cart-btn" data-id="${p.id}" title="Add to cart">
            <i class="fa-solid fa-bag-shopping"></i>
          </button>
        </div>
      </div>
    </div>
  `;
}

// ─── Attach Card Event Listeners ────────────────
function attachCardListeners() {
  // Add to cart
  document.querySelectorAll('.add-cart-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.dataset.id;
      const p = allProducts.find(x => x.id === id) || FALLBACK_PRODUCTS.find(x => x.id === id);
      if (p) window.LuxeApp.addToCart(p);
    });
  });
  // Wishlist
  document.querySelectorAll('.wishlist-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.dataset.id;
      const p = allProducts.find(x => x.id === id) || FALLBACK_PRODUCTS.find(x => x.id === id);
      if (p) {
        const isNow = window.LuxeApp.toggleWishlist(p);
        btn.classList.toggle('wishlisted', isNow);
        btn.innerHTML = `<i class="fa-${isNow ? 'solid' : 'regular'} fa-heart"></i>`;
      }
    });
  });
  // Quick View
  document.querySelectorAll('.quick-view-trigger').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.dataset.id;
      const p = allProducts.find(x => x.id === id) || FALLBACK_PRODUCTS.find(x => x.id === id);
      if (p) openQuickView(p);
    });
  });
  // Card click → product page
  document.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (!e.target.closest('button')) {
        window.location.href = `product.html?id=${card.dataset.id}`;
      }
    });
  });
}

// ─── Featured Products (Homepage) ───────────────
async function loadFeaturedProducts() {
  const grid = document.getElementById('featuredProducts');
  if (!grid) return;
  grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;"><div class="spinner" style="margin:auto"></div></div>';
  const data = await fetchProducts({ featured: 'true', limit: 4 });
  allProducts = [...allProducts, ...(data.data || [])];
  grid.innerHTML = (data.data || []).map(productCardHTML).join('');
  attachCardListeners();
  window.LuxeApp.updateCartBadge();
}

// ─── Best Sellers Carousel ───────────────────────
async function loadBestSellers() {
  const track = document.getElementById('bestSellersTrack');
  if (!track) return;
  const data = await fetchProducts({ bestSeller: 'true', limit: 6 });
  allProducts = [...allProducts, ...(data.data || [])];
  track.innerHTML = (data.data || []).map(productCardHTML).join('');
  attachCardListeners();
  // Carousel buttons
  document.querySelector('.carousel-btn.prev')?.addEventListener('click', () => track.scrollBy({ left: -280, behavior: 'smooth' }));
  document.querySelector('.carousel-btn.next')?.addEventListener('click', () => track.scrollBy({ left: 280, behavior: 'smooth' }));
}

// ─── Shop Page ───────────────────────────────────
async function initShopPage() {
  const params = new URLSearchParams(window.location.search);
  let filters = {
    category: params.get('category') || 'all',
    search: params.get('search') || '',
    sort: 'popular',
    page: 1,
    limit: PRODUCTS_PER_PAGE
  };
  if (filters.category !== 'all') {
    const catFilter = document.querySelector(`[data-category="${filters.category}"]`);
    if (catFilter) catFilter.click();
  }
  if (filters.search) {
    const searchInput = document.getElementById('shopSearch');
    if (searchInput) searchInput.value = filters.search;
  }
  await renderShopProducts(filters);
  initShopFilters(filters);
}

async function renderShopProducts(filters) {
  const grid = document.getElementById('productsGrid');
  const countEl = document.getElementById('resultsCount');
  if (!grid) return;
  grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:60px;"><div class="spinner" style="margin:auto"></div></div>';
  const data = await fetchProducts(filters);
  allProducts = data.data || [];
  if (allProducts.length === 0) {
    grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:60px;"><i class="fa-solid fa-bottle-water" style="font-size:3rem;color:var(--primary);opacity:0.4"></i><p style="margin-top:16px;color:var(--text-muted)">No products found. Try different filters.</p></div>';
    return;
  }
  if (countEl) countEl.innerHTML = `Showing <span>${allProducts.length}</span> of <span>${data.pagination?.total || allProducts.length}</span> products`;
  grid.innerHTML = allProducts.map(productCardHTML).join('');
  attachCardListeners();
  renderPagination(data.pagination, filters);
}

function renderPagination(pagination, filters) {
  const paginationEl = document.getElementById('pagination');
  if (!paginationEl || !pagination) return;
  paginationEl.innerHTML = '';
  if (pagination.pages <= 1) return;
  for (let i = 1; i <= pagination.pages; i++) {
    const btn = document.createElement('button');
    btn.className = `page-btn ${i === pagination.page ? 'active' : ''}`;
    btn.textContent = i;
    btn.addEventListener('click', () => {
      filters.page = i;
      renderShopProducts(filters);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    paginationEl.appendChild(btn);
  }
}

function initShopFilters(filters) {
  // Category
  document.querySelectorAll('[data-category]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-category]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filters.category = btn.dataset.category;
      filters.page = 1;
      renderShopProducts(filters);
    });
  });
  // Sort
  const sortSel = document.getElementById('sortSelect');
  if (sortSel) {
    sortSel.addEventListener('change', () => {
      filters.sort = sortSel.value;
      filters.page = 1;
      renderShopProducts(filters);
    });
  }
  // Price range
  const priceRange = document.getElementById('priceRange');
  if (priceRange) {
    priceRange.addEventListener('input', () => {
      const val = priceRange.value;
      document.getElementById('maxPriceVal').textContent = window.LuxeApp.formatPrice(val);
      filters.maxPrice = val;
      filters.page = 1;
      setTimeout(() => renderShopProducts(filters), 400);
    });
  }
  // Search
  const shopSearch = document.getElementById('shopSearch');
  if (shopSearch) {
    shopSearch.addEventListener('input', debounce(() => {
      filters.search = shopSearch.value.trim();
      filters.page = 1;
      renderShopProducts(filters);
    }, 400));
  }
  // Filter toggle (mobile)
  const filterToggle = document.getElementById('filterToggle');
  const sidebar = document.querySelector('.filters-sidebar');
  filterToggle?.addEventListener('click', () => sidebar?.classList.toggle('open'));
  document.querySelector('.close-filters')?.addEventListener('click', () => sidebar?.classList.remove('open'));
}

// ─── Product Detail Page ─────────────────────────
async function loadProductDetail() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  if (!id) return;

  const data = await fetchProducts({ limit: 100 });
  allProducts = data.data || FALLBACK_PRODUCTS;
  const product = allProducts.find(p => p.id === id) || FALLBACK_PRODUCTS.find(p => p.id === id);
  if (!product) return;

  renderProductDetail(product);
  loadRelatedProducts(product);
}

function renderProductDetail(p) {
  const container = document.getElementById('productDetailContainer');
  if (!container) return;
  const discount = window.LuxeApp.discountPct(p.originalPrice, p.price);
  document.title = `${p.name} — Luxe Parfums`;

  container.innerHTML = `
    <div class="product-detail">
      <div class="product-gallery fade-in-left">
        <div class="gallery-main" id="galleryMain">
          <img src="${p.images[0] || p.image}" alt="${p.name}" id="mainImg">
        </div>
        <div class="gallery-thumbs">
          ${(p.images || [p.image]).map((img, i) => `
            <div class="thumb-img ${i===0?'active':''}" data-src="${img}" data-idx="${i}">
              <img src="${img}" alt="${p.name}" loading="lazy">
            </div>
          `).join('')}
        </div>
      </div>
      <div class="product-detail-info fade-in-right">
        <div>
          <div class="product-meta" style="margin-bottom:8px">
            <span class="product-brand">${p.brand}</span>
            <span class="product-category">${p.category}</span>
          </div>
          <h1 class="product-name" style="font-size:2rem">${p.name}</h1>
          <div class="product-rating" style="margin:12px 0">
            ${window.LuxeApp.starsHTML(p.rating)}
            <span class="stars-count">(${p.reviews} reviews)</span>
          </div>
          <div style="margin-bottom:16px">
            <span class="product-price" style="font-size:1.8rem">${window.LuxeApp.formatPrice(p.price)}</span>
            ${p.originalPrice ? `<span class="product-orig-price" style="font-size:1.1rem">${window.LuxeApp.formatPrice(p.originalPrice)}</span>` : ''}
            ${discount > 0 ? `<span class="product-discount">-${discount}% OFF</span>` : ''}
          </div>
          <p style="color:var(--text-muted);font-size:0.95rem;line-height:1.8;margin-bottom:20px">${p.description}</p>
        </div>
        <div>
          <p style="font-size:0.72rem;letter-spacing:2px;text-transform:uppercase;color:var(--primary);margin-bottom:10px">Select Size</p>
          <div class="modal-sizes" id="sizeOptions">
            ${p.sizes.map((s, i) => `<button class="size-btn ${i===1?'active':''}" data-size="${s}">${s}</button>`).join('')}
          </div>
        </div>
        <div>
          <p style="font-size:0.72px;letter-spacing:2px;text-transform:uppercase;color:var(--primary);margin-bottom:10px;font-size:0.72rem">Quantity</p>
          <div class="qty-control">
            <button class="qty-btn" id="qtyMinus"><i class="fa-solid fa-minus"></i></button>
            <span class="qty-number" id="qtyNum">1</span>
            <button class="qty-btn" id="qtyPlus"><i class="fa-solid fa-plus"></i></button>
          </div>
        </div>
        <div style="display:flex;gap:12px;flex-wrap:wrap">
          <button class="btn btn-primary btn-lg" id="addToCartBtn" style="flex:1">
            <i class="fa-solid fa-bag-shopping"></i> Add to Cart
          </button>
          <button class="btn btn-outline btn-lg" id="buyNowBtn">
            <i class="fa-solid fa-bolt"></i> Buy Now
          </button>
          <button class="btn btn-dark btn-icon btn-lg" id="detailWishlistBtn" title="Wishlist">
            <i class="fa-${window.LuxeApp.isWishlisted(p.id)?'solid':'regular'} fa-heart"></i>
          </button>
        </div>
        <div style="background:var(--glass);border:1px solid var(--glass-border);border-radius:var(--radius-sm);padding:16px">
          <div style="display:flex;gap:24px;flex-wrap:wrap">
            <div style="display:flex;align-items:center;gap:8px;font-size:0.85rem"><i class="fa-solid fa-shield-halved" style="color:var(--primary)"></i> Authentic</div>
            <div style="display:flex;align-items:center;gap:8px;font-size:0.85rem"><i class="fa-solid fa-truck" style="color:var(--primary)"></i> Free Delivery ₦50,000+</div>
            <div style="display:flex;align-items:center;gap:8px;font-size:0.85rem"><i class="fa-solid fa-rotate-left" style="color:var(--primary)"></i> 30-Day Returns</div>
          </div>
        </div>
      </div>
    </div>
  `;

  // Tabs
  const tabsContainer = document.getElementById('productTabs');
  if (tabsContainer) {
    tabsContainer.innerHTML = `
      <div class="product-tabs">
        <div class="tab-nav">
          <button class="tab-btn active" data-tab="description">Description</button>
          <button class="tab-btn" data-tab="notes">Fragrance Notes</button>
          <button class="tab-btn" data-tab="reviews">Reviews (${p.reviews})</button>
        </div>
        <div class="tab-content active" id="tab-description">
          <p style="color:var(--text-muted);line-height:1.9">${p.description}</p>
        </div>
        <div class="tab-content" id="tab-notes">
          <div class="notes-grid" style="grid-template-columns:repeat(3,1fr);gap:16px">
            ${['top','middle','base'].map(layer => `
              <div class="note-item" style="padding:20px">
                <div class="note-type" style="font-size:0.8rem;margin-bottom:10px">${layer} notes</div>
                ${(p.notes[layer]||[]).map(n => `<span style="display:inline-block;background:var(--glass);border:1px solid var(--glass-border);border-radius:20px;padding:4px 12px;font-size:0.78rem;margin:3px;color:var(--primary)">${n}</span>`).join('')}
              </div>
            `).join('')}
          </div>
        </div>
        <div class="tab-content" id="tab-reviews">
          ${generateReviews(p)}
        </div>
      </div>
    `;
  }

  // Attach events
  let qty = 1, selectedSize = p.sizes[1] || p.sizes[0];
  document.getElementById('qtyMinus')?.addEventListener('click', () => { if (qty > 1) { qty--; document.getElementById('qtyNum').textContent = qty; }});
  document.getElementById('qtyPlus')?.addEventListener('click', () => { qty++; document.getElementById('qtyNum').textContent = qty; });
  document.querySelectorAll('#sizeOptions .size-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#sizeOptions .size-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedSize = btn.dataset.size;
    });
  });
  document.getElementById('addToCartBtn')?.addEventListener('click', () => {
    for (let i = 0; i < qty; i++) window.LuxeApp.addToCart(p, 1, selectedSize);
  });
  document.getElementById('buyNowBtn')?.addEventListener('click', () => {
    window.LuxeApp.addToCart(p, qty, selectedSize);
    window.location.href = 'cart.html';
  });
  document.getElementById('detailWishlistBtn')?.addEventListener('click', function() {
    const isNow = window.LuxeApp.toggleWishlist(p);
    this.innerHTML = `<i class="fa-${isNow?'solid':'regular'} fa-heart"></i>`;
  });
  // Gallery
  document.querySelectorAll('.thumb-img').forEach(thumb => {
    thumb.addEventListener('click', () => {
      document.querySelectorAll('.thumb-img').forEach(t => t.classList.remove('active'));
      thumb.classList.add('active');
      document.getElementById('mainImg').src = thumb.dataset.src;
    });
  });
  // Tabs
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`tab-${btn.dataset.tab}`)?.classList.add('active');
    });
  });

  // Init scroll animations
  setTimeout(() => window.LuxeApp && document.querySelectorAll('.fade-in, .fade-in-left, .fade-in-right').forEach(el => {
    const obs = new IntersectionObserver(([e]) => { if(e.isIntersecting) { el.classList.add('visible'); obs.unobserve(el); } });
    obs.observe(el);
  }), 100);
}

function generateReviews(p) {
  const reviewers = [
    { name: 'Adaeze O.', rating: 5, text: 'Absolutely divine fragrance! This is my go-to scent for every occasion. The longevity is incredible.' },
    { name: 'Emeka K.', rating: 4, text: 'Great quality and very long-lasting. The bottle design is also beautiful. Will definitely buy again!' },
    { name: 'Fatima B.', rating: 5, text: 'I ordered this as a gift and my mother loved it! The packaging was gorgeous and the scent is luxurious.' }
  ];
  return reviewers.map(r => `
    <div class="review-card">
      <div class="reviewer">
        <div class="reviewer-avatar">${r.name[0]}</div>
        <div class="reviewer-info">
          <div class="reviewer-name">${r.name}</div>
          <div class="review-date">${new Date(Date.now() - Math.random() * 30 * 86400000).toLocaleDateString()}</div>
        </div>
        ${window.LuxeApp.starsHTML(r.rating)}
      </div>
      <p style="color:var(--text-muted);font-size:0.9rem;line-height:1.7">${r.text}</p>
    </div>
  `).join('');
}

async function loadRelatedProducts(product) {
  const container = document.getElementById('relatedProducts');
  if (!container) return;
  const data = await fetchProducts({ category: product.category, limit: 4 });
  const related = (data.data || []).filter(p => p.id !== product.id).slice(0, 4);
  container.innerHTML = related.map(productCardHTML).join('');
  attachCardListeners();
}

// ─── Quick View Modal ────────────────────────────
function openQuickView(p) {
  let modal = document.getElementById('quickViewModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'quickViewModal';
    modal.className = 'modal-overlay';
    document.body.appendChild(modal);
  }
  const discount = window.LuxeApp.discountPct(p.originalPrice, p.price);
  modal.innerHTML = `
    <div class="modal-box">
      <button class="modal-close" id="closeQuickView"><i class="fa-solid fa-xmark"></i></button>
      <div class="modal-body">
        <div class="modal-img">
          <img src="${p.image}" alt="${p.name}" onerror="this.src='https://images.unsplash.com/photo-1594035910387-fea47794261f?w=600'">
        </div>
        <div class="modal-info">
          <div>
            <span class="product-brand">${p.brand}</span>
            <h2 class="product-name" style="margin:8px 0">${p.name}</h2>
            <div class="product-rating" style="margin-bottom:12px">
              ${window.LuxeApp.starsHTML(p.rating)}
              <span class="stars-count">(${p.reviews})</span>
            </div>
            <div style="margin-bottom:16px">
              <span class="product-price" style="font-size:1.5rem">${window.LuxeApp.formatPrice(p.price)}</span>
              ${p.originalPrice?`<span class="product-orig-price">${window.LuxeApp.formatPrice(p.originalPrice)}</span>`:''}
              ${discount>0?`<span class="product-discount">-${discount}%</span>`:''}
            </div>
            <p style="color:var(--text-muted);font-size:0.88rem;line-height:1.7;margin-bottom:16px">${p.description}</p>
          </div>
          <div>
            <p style="font-size:0.72rem;letter-spacing:2px;text-transform:uppercase;color:var(--primary);margin-bottom:8px">Size</p>
            <div class="modal-sizes" id="qvSizes">${p.sizes.map((s,i)=>`<button class="size-btn ${i===1?'active':''}" data-size="${s}">${s}</button>`).join('')}</div>
          </div>
          <div class="notes-grid">
            ${['top','middle','base'].map(l=>`<div class="note-item"><div class="note-type">${l}</div><div class="note-values">${(p.notes[l]||[]).slice(0,2).join(', ')}</div></div>`).join('')}
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <button class="btn btn-primary" style="flex:1" id="qvAddCart"><i class="fa-solid fa-bag-shopping"></i> Add to Cart</button>
            <a href="product.html?id=${p.id}" class="btn btn-outline">View Details</a>
          </div>
        </div>
      </div>
    </div>
  `;
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';

  // Size selection
  let selectedSize = p.sizes[1] || p.sizes[0];
  modal.querySelectorAll('#qvSizes .size-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      modal.querySelectorAll('#qvSizes .size-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedSize = btn.dataset.size;
    });
  });
  modal.querySelector('#qvAddCart')?.addEventListener('click', () => {
    window.LuxeApp.addToCart(p, 1, selectedSize);
    closeModal();
  });
  modal.querySelector('#closeQuickView')?.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  function closeModal() {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }
}

// ─── Debounce ────────────────────────────────────
function debounce(fn, delay) {
  let t; return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), delay); };
}

// ─── Fallback product data ───────────────────────
const FALLBACK_PRODUCTS = [
  { id:"1", name:"Midnight Oud", brand:"Luxe Parfums", price:45000, originalPrice:55000, category:"men", description:"A rich, smoky blend of rare oud wood.", notes:{top:["Black Pepper","Bergamot","Saffron"],middle:["Oud Wood","Black Rose","Patchouli"],base:["Dark Amber","Musk","Sandalwood"]}, sizes:["30ml","50ml","100ml"], rating:4.8, reviews:124, image:"https://images.unsplash.com/photo-1594035910387-fea47794261f?w=600", images:["https://images.unsplash.com/photo-1594035910387-fea47794261f?w=600","https://images.unsplash.com/photo-1590736969596-cf6ea5de63a2?w=600"], featured:true, bestSeller:true, new:false, tags:["woody","oriental","oud"] },
  { id:"2", name:"Rose Éternelle", brand:"Maison Élite", price:38000, originalPrice:45000, category:"women", description:"An eternal dance of the finest Bulgarian roses.", notes:{top:["Bulgarian Rose","Lychee","Bergamot"],middle:["Jasmine","Peony","Iris"],base:["Vanilla","White Musk","Cedarwood"]}, sizes:["30ml","50ml","100ml"], rating:4.9, reviews:256, image:"https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=600", images:["https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=600"], featured:true, bestSeller:true, new:false, tags:["floral","romantic","feminine"] },
  { id:"3", name:"Velvet Noir", brand:"Noir Essence", price:52000, originalPrice:62000, category:"unisex", description:"A daring and seductive unisex scent.", notes:{top:["Black Currant","Cardamom","Grapefruit"],middle:["Dark Rose","Violet","Leather"],base:["Amber","Oud","Benzoin"]}, sizes:["50ml","100ml"], rating:4.7, reviews:98, image:"https://images.unsplash.com/photo-1541643600914-78b084683702?w=600", images:["https://images.unsplash.com/photo-1541643600914-78b084683702?w=600"], featured:true, bestSeller:false, new:true, tags:["oriental","leather","unisex"] },
  { id:"4", name:"Citrus Bloom", brand:"Maison Élite", price:29000, originalPrice:35000, category:"women", description:"A refreshing burst of sun-ripened citrus flowers.", notes:{top:["Mandarin","Lemon","Neroli"],middle:["Jasmine","Orange Blossom","White Tea"],base:["Sandalwood","Musk","Amber"]}, sizes:["30ml","50ml","100ml"], rating:4.6, reviews:187, image:"https://images.unsplash.com/photo-1571781418606-70265b9cce90?w=600", images:["https://images.unsplash.com/photo-1571781418606-70265b9cce90?w=600"], featured:false, bestSeller:true, new:false, tags:["citrus","fresh","floral"] },
  { id:"5", name:"Cedar & Amber", brand:"Luxe Parfums", price:41000, originalPrice:50000, category:"men", description:"A noble blend of aged cedarwood and golden amber.", notes:{top:["Bergamot","Elemi","Pink Pepper"],middle:["Cedarwood","Vetiver","Leather"],base:["Amber","Labdanum","Musk"]}, sizes:["50ml","100ml"], rating:4.7, reviews:143, image:"https://images.unsplash.com/photo-1590736969596-cf6ea5de63a2?w=600", images:["https://images.unsplash.com/photo-1590736969596-cf6ea5de63a2?w=600"], featured:false, bestSeller:true, new:false, tags:["woody","amber","masculine"] },
  { id:"6", name:"Oriental Musk", brand:"Noir Essence", price:35000, originalPrice:42000, category:"unisex", description:"An intoxicating oriental blend.", notes:{top:["Saffron","Cinnamon","Aldehydes"],middle:["Rose","Incense","Jasmine"],base:["White Musk","Tonka Bean","Labdanum"]}, sizes:["30ml","50ml","100ml"], rating:4.5, reviews:76, image:"https://images.unsplash.com/photo-1587017539504-67cfbddac569?w=600", images:["https://images.unsplash.com/photo-1587017539504-67cfbddac569?w=600"], featured:false, bestSeller:false, new:true, tags:["oriental","musk","spicy"] },
  { id:"7", name:"La Femme", brand:"Maison Élite", price:48000, originalPrice:58000, category:"women", description:"The ultimate feminine statement.", notes:{top:["Calabrian Bergamot","Mandarin","Raspberry"],middle:["Peony","Iris","Rose"],base:["Cashmere Wood","White Musk","Ambrette"]}, sizes:["50ml","100ml"], rating:4.9, reviews:312, image:"https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=600", images:["https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=600"], featured:true, bestSeller:true, new:false, tags:["floral","feminine","luxury"] },
  { id:"8", name:"Black Intense", brand:"Noir Essence", price:55000, originalPrice:65000, category:"men", description:"An intense, powerful composition.", notes:{top:["Black Basalt","Cracked Pepper","Juniper"],middle:["Smoked Leather","Black Oud","Cumin"],base:["Vetiver","Frankincense","Dark Amber"]}, sizes:["50ml","100ml"], rating:4.8, reviews:89, image:"https://images.unsplash.com/photo-1619994121345-b61cd610c5a6?w=600", images:["https://images.unsplash.com/photo-1619994121345-b61cd610c5a6?w=600"], featured:true, bestSeller:false, new:true, tags:["woody","dark","intense"] },
  { id:"9", name:"Floral Fantasy", brand:"Maison Élite", price:32000, originalPrice:38000, category:"women", description:"A dreamy, whimsical floral fantasy.", notes:{top:["Violet Leaves","Pink Pepper","Bergamot"],middle:["Lily of the Valley","Freesia","Magnolia"],base:["Musk","Amber","Sandalwood"]}, sizes:["30ml","50ml","100ml"], rating:4.6, reviews:201, image:"https://images.unsplash.com/photo-1596994838756-a8e73d2ab975?w=600", images:["https://images.unsplash.com/photo-1596994838756-a8e73d2ab975?w=600"], featured:false, bestSeller:true, new:false, tags:["floral","light","feminine"] },
  { id:"10", name:"Aqua Marine", brand:"Luxe Parfums", price:36000, originalPrice:44000, category:"men", description:"A fresh aquatic journey.", notes:{top:["Sea Salt","Citrus Zest","Aquozone"],middle:["Driftwood","Vetiver","Green Tea"],base:["Cedarwood","White Musk","Ambergris"]}, sizes:["50ml","100ml"], rating:4.5, reviews:167, image:"https://images.unsplash.com/photo-1547887538-047c4e9c7e8e?w=600", images:["https://images.unsplash.com/photo-1547887538-047c4e9c7e8e?w=600"], featured:false, bestSeller:false, new:false, tags:["aquatic","fresh","masculine"] },
  { id:"11", name:"Sensual Vanilla", brand:"Noir Essence", price:42000, originalPrice:50000, category:"unisex", description:"Luxuriously warm and inviting.", notes:{top:["Bergamot","Lemon","Geranium"],middle:["Heliotrope","Jasmine","Orris"],base:["Madagascar Vanilla","Tonka Bean","Sandalwood"]}, sizes:["30ml","50ml","100ml"], rating:4.7, reviews:134, image:"https://images.unsplash.com/photo-1583759136431-8ec3d9c1a0a0?w=600", images:["https://images.unsplash.com/photo-1583759136431-8ec3d9c1a0a0?w=600"], featured:false, bestSeller:true, new:false, tags:["vanilla","warm","sensual"] },
  { id:"12", name:"Royal Oud", brand:"Luxe Parfums", price:60000, originalPrice:75000, category:"men", description:"The crown jewel of our collection.", notes:{top:["Rose Absolute","Saffron","Bergamot"],middle:["Royal Oud","Agarwood","Jasmine"],base:["Golden Amber","Sandalwood","Musk"]}, sizes:["50ml","100ml"], rating:5.0, reviews:67, image:"https://images.unsplash.com/photo-1525904097878-94fb15835963?w=600", images:["https://images.unsplash.com/photo-1525904097878-94fb15835963?w=600"], featured:true, bestSeller:false, new:false, tags:["oud","royal","premium"] }
];
