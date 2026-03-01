/* ═══════════════════════════════════════════════════
   ADMIN.JS — Admin Dashboard
═══════════════════════════════════════════════════ */

const ADMIN_API = '/api';
let adminToken = localStorage.getItem('admin_token');

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('adminLogin')) initAdminLogin();
  if (document.getElementById('dashboardPage')) {
    if (!adminToken) { window.location.href = 'login.html'; return; }
    initAdminDashboard();
    initAdminSidebar();
  }
});

// ─── Login ──────────────────────────────────────
function initAdminLogin() {
  const form = document.getElementById('adminLoginForm');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('adminEmail')?.value;
    const password = document.getElementById('adminPassword')?.value;
    const errEl = document.getElementById('loginError');
    const btn = form.querySelector('[type="submit"]');

    if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Logging in...'; }
    if (errEl) errEl.style.display = 'none';

    try {
      const res = await fetch(`${ADMIN_API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem('admin_token', data.data.token);
        localStorage.setItem('admin_user', JSON.stringify(data.data.user));
        window.location.href = 'dashboard.html';
      } else {
        if (errEl) { errEl.textContent = data.message || 'Invalid credentials.'; errEl.style.display = 'block'; }
      }
    } catch {
      if (errEl) { errEl.textContent = 'Connection error. Please try again.'; errEl.style.display = 'block'; }
    }
    if (btn) { btn.disabled = false; btn.innerHTML = 'Login <i class="fa-solid fa-arrow-right"></i>'; }
  });
}

// ─── Dashboard ──────────────────────────────────
async function initAdminDashboard() {
  // Show user info
  try {
    const user = JSON.parse(localStorage.getItem('admin_user') || '{}');
    const nameEl = document.getElementById('adminName');
    if (nameEl) nameEl.textContent = user.name || user.email || 'Admin';
  } catch {}

  // Load stats
  try {
    const res = await fetch(`${ADMIN_API}/stats`, { headers: { Authorization: `Bearer ${adminToken}` } });
    const data = await res.json();
    if (data.success) renderDashboardStats(data.data);
  } catch {
    renderDashboardStats({
      totals: { products: 12, orders: 5, revenue: 285000, contacts: 3, subscribers: 8, pendingOrders: 2, completedOrders: 3, unreadMessages: 1 },
      monthlySales: { 'Sep 24': 0, 'Oct 24': 45000, 'Nov 24': 85000, 'Dec 24': 95000, 'Jan 25': 60000, 'Feb 25': 285000 },
      recentOrders: []
    });
  }

  // Load products, orders, contacts
  initAdminSection('products');
  loadLogoutBtn();
}

function renderDashboardStats(stats) {
  const t = stats.totals;
  const counters = [
    { id: 'statRevenue', value: '₦' + Number(t.revenue || 0).toLocaleString() },
    { id: 'statOrders', value: t.orders || 0 },
    { id: 'statProducts', value: t.products || 0 },
    { id: 'statSubscribers', value: t.subscribers || 0 }
  ];
  counters.forEach(c => {
    const el = document.getElementById(c.id);
    if (el) el.textContent = c.value;
  });

  // Chart
  if (window.Chart && stats.monthlySales) {
    const ctx = document.getElementById('salesChart');
    if (ctx) {
      new Chart(ctx, {
        type: 'line',
        data: {
          labels: Object.keys(stats.monthlySales),
          datasets: [{
            label: 'Revenue (₦)',
            data: Object.values(stats.monthlySales),
            borderColor: '#c8963e',
            backgroundColor: 'rgba(200,150,62,0.1)',
            borderWidth: 2,
            fill: true,
            tension: 0.4,
            pointBackgroundColor: '#c8963e',
            pointRadius: 4
          }]
        },
        options: {
          responsive: true,
          plugins: { legend: { display: false }, tooltip: { backgroundColor: '#1a1a2e', borderColor: '#c8963e', borderWidth: 1, titleColor: '#c8963e', bodyColor: '#f8f4ef' } },
          scales: {
            x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#9a9ab0' } },
            y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#9a9ab0', callback: v => '₦' + (v/1000)+'k' } }
          }
        }
      });
    }

    // Donut chart
    const donutCtx = document.getElementById('categoryChart');
    if (donutCtx) {
      new Chart(donutCtx, {
        type: 'doughnut',
        data: {
          labels: ['Men', 'Women', 'Unisex'],
          datasets: [{ data: [45, 38, 17], backgroundColor: ['#c8963e', '#e8c37b', '#a07030'], borderWidth: 0, hoverOffset: 6 }]
        },
        options: {
          responsive: true,
          cutout: '65%',
          plugins: { legend: { labels: { color: '#9a9ab0', padding: 16 } } }
        }
      });
    }
  }

  // Recent orders
  if (stats.recentOrders?.length > 0) renderRecentOrders(stats.recentOrders);
}

function renderRecentOrders(orders) {
  const tbody = document.getElementById('recentOrdersBody');
  if (!tbody) return;
  tbody.innerHTML = orders.slice(0, 5).map(o => `
    <tr>
      <td style="font-family:monospace;font-size:0.82rem">${o.id}</td>
      <td>${o.customer?.name || 'N/A'}</td>
      <td style="color:var(--primary);font-weight:600">₦${Number(o.total||0).toLocaleString()}</td>
      <td><span class="status-badge status-${o.status||'pending'}">${o.status||'pending'}</span></td>
      <td style="font-size:0.8rem;color:var(--text-muted)">${new Date(o.createdAt).toLocaleDateString()}</td>
    </tr>
  `).join('');
}

// ─── Section Management ──────────────────────────
async function initAdminSection(section) {
  if (section === 'products') loadAdminProducts();
  else if (section === 'orders') loadAdminOrders();
  else if (section === 'messages') loadAdminContacts();
}

async function loadAdminProducts() {
  const tbody = document.getElementById('productsTableBody');
  if (!tbody) return;
  try {
    const res = await fetch(`${ADMIN_API}/products`, { headers: { Authorization: `Bearer ${adminToken}` } });
    const data = await res.json();
    const products = data.data || [];
    tbody.innerHTML = products.map(p => `
      <tr>
        <td><img src="${p.image}" style="width:44px;height:44px;border-radius:8px;object-fit:cover"></td>
        <td><div style="font-weight:600">${p.name}</div><div style="font-size:0.75rem;color:var(--text-muted)">${p.brand}</div></td>
        <td><span class="product-category">${p.category}</span></td>
        <td style="color:var(--primary);font-weight:600">₦${Number(p.price).toLocaleString()}</td>
        <td>${p.stock}</td>
        <td>${window.LuxeApp?.starsHTML(p.rating) || p.rating + '★'}</td>
        <td>
          <div style="display:flex;gap:6px">
            <button class="btn btn-outline btn-sm" onclick="editProduct('${p.id}')"><i class="fa-solid fa-pen"></i></button>
            <button class="btn btn-dark btn-sm" style="color:#e74c3c" onclick="deleteProduct('${p.id}')"><i class="fa-solid fa-trash"></i></button>
          </div>
        </td>
      </tr>
    `).join('');
  } catch { tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--text-muted)">Load failed.</td></tr>'; }
}

async function loadAdminOrders() {
  const tbody = document.getElementById('ordersTableBody');
  if (!tbody) return;
  try {
    const res = await fetch(`${ADMIN_API}/orders`, { headers: { Authorization: `Bearer ${adminToken}` } });
    const data = await res.json();
    const orders = data.data || [];
    if (orders.length === 0) { tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:40px">No orders yet.</td></tr>'; return; }
    tbody.innerHTML = orders.map(o => `
      <tr>
        <td style="font-family:monospace;font-size:0.82rem">${o.id}</td>
        <td>${o.customer?.name || 'N/A'}</td>
        <td>${o.items?.length || 0} items</td>
        <td style="color:var(--primary);font-weight:600">₦${Number(o.total||0).toLocaleString()}</td>
        <td><span class="status-badge status-${o.status||'pending'}">${o.status||'pending'}</span></td>
        <td>${new Date(o.createdAt).toLocaleDateString()}</td>
      </tr>
    `).join('');
  } catch { tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--text-muted)">Load failed.</td></tr>'; }
}

async function loadAdminContacts() {
  const tbody = document.getElementById('messagesTableBody');
  if (!tbody) return;
  try {
    const res = await fetch(`${ADMIN_API}/contact`, { headers: { Authorization: `Bearer ${adminToken}` } });
    const data = await res.json();
    const contacts = data.data || [];
    if (contacts.length === 0) { tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:40px">No messages yet.</td></tr>'; return; }
    tbody.innerHTML = contacts.map(c => `
      <tr>
        <td>${c.name}</td>
        <td>${c.email}</td>
        <td>${c.subject || 'General'}</td>
        <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${c.message}</td>
        <td><span class="status-badge status-${c.status}">${c.status}</span></td>
      </tr>
    `).join('');
  } catch { tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--text-muted)">Load failed.</td></tr>'; }
}

// ─── Sidebar Nav ─────────────────────────────────
function initAdminSidebar() {
  const menuToggle = document.getElementById('adminMenuToggle');
  const sidebar = document.querySelector('.admin-sidebar');
  menuToggle?.addEventListener('click', () => sidebar?.classList.toggle('open'));

  document.querySelectorAll('.sidebar-link[data-section]').forEach(link => {
    link.addEventListener('click', () => {
      document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
      link.classList.add('active');
      const section = link.dataset.section;
      document.querySelectorAll('.admin-section').forEach(s => s.style.display = 'none');
      document.getElementById(`section-${section}`)?.style.setProperty('display', 'block');
      initAdminSection(section);
    });
  });
}

function deleteProduct(id) {
  if (!confirm('Delete this product?')) return;
  fetch(`${ADMIN_API}/products/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${adminToken}` } })
    .then(r => r.json())
    .then(d => { if (d.success) { window.LuxeApp?.showToast('Product deleted.', 'success'); loadAdminProducts(); } })
    .catch(() => window.LuxeApp?.showToast('Delete failed.', 'error'));
}

function editProduct(id) {
  window.LuxeApp?.showToast('Edit product modal coming soon!', 'info');
}

function loadLogoutBtn() {
  const btn = document.getElementById('logoutBtn');
  btn?.addEventListener('click', () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    window.location.href = 'login.html';
  });
}
