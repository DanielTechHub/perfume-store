/* ═══════════════════════════════════════════════════
   CART.JS — Shopping Cart Logic
═══════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('cartContainer')) renderCartPage();
});

function renderCartPage() {
  const container = document.getElementById('cartContainer');
  const summaryContainer = document.getElementById('orderSummary');
  const cart = window.LuxeApp.getCart();

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="empty-cart">
        <div class="empty-cart-icon"><i class="fa-solid fa-cart-shopping"></i></div>
        <h3>Your Cart is Empty</h3>
        <p>Looks like you haven't added any fragrances yet.</p>
        <a href="shop.html" class="btn btn-primary btn-lg"><i class="fa-solid fa-store"></i> Browse Collection</a>
      </div>
    `;
    if (summaryContainer) summaryContainer.style.display = 'none';
    return;
  }

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = subtotal >= 50000 ? 0 : 2500;
  const tax = Math.round(subtotal * 0.075);
  const total = subtotal + shipping + tax;

  // Table (desktop)
  container.innerHTML = `
    <div class="cart-table-wrap">
      <table class="cart-table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Price</th>
            <th>Quantity</th>
            <th>Total</th>
            <th></th>
          </tr>
        </thead>
        <tbody id="cartTableBody">
          ${cart.map(item => `
            <tr data-key="${item.key}">
              <td>
                <div class="cart-product-info">
                  <div class="cart-img">
                    <img src="${item.image}" alt="${item.name}" onerror="this.src='https://images.unsplash.com/photo-1594035910387-fea47794261f?w=300'">
                  </div>
                  <div>
                    <div class="cart-product-name">${item.name}</div>
                    <div class="cart-product-meta">${item.brand || ''} • ${item.size}</div>
                  </div>
                </div>
              </td>
              <td class="cart-price">${window.LuxeApp.formatPrice(item.price)}</td>
              <td>
                <div class="qty-control">
                  <button class="qty-btn cart-qty-btn" data-key="${item.key}" data-action="minus">-</button>
                  <span class="qty-number cart-qty-num" data-key="${item.key}">${item.qty}</span>
                  <button class="qty-btn cart-qty-btn" data-key="${item.key}" data-action="plus">+</button>
                </div>
              </td>
              <td class="cart-subtotal">${window.LuxeApp.formatPrice(item.price * item.qty)}</td>
              <td>
                <button class="remove-btn cart-remove" data-key="${item.key}" title="Remove">
                  <i class="fa-solid fa-xmark"></i>
                </button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      <div style="padding:16px 20px;border-top:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px">
        <a href="shop.html" class="btn btn-outline btn-sm"><i class="fa-solid fa-arrow-left"></i> Continue Shopping</a>
        <button class="btn btn-dark btn-sm" id="clearCartBtn"><i class="fa-solid fa-trash"></i> Clear Cart</button>
      </div>
    </div>
  `;

  // Order Summary
  if (summaryContainer) {
    summaryContainer.innerHTML = `
      <div class="order-summary">
        <h3>Order Summary</h3>
        <div class="summary-row">
          <span class="label">Subtotal (${cart.reduce((s,i)=>s+i.qty,0)} items)</span>
          <span id="summarySubtotal">${window.LuxeApp.formatPrice(subtotal)}</span>
        </div>
        <div class="summary-row">
          <span class="label">Shipping</span>
          <span style="color:${shipping===0?'#2ecc71':'inherit'}">${shipping === 0 ? 'FREE' : window.LuxeApp.formatPrice(shipping)}</span>
        </div>
        <div class="summary-row">
          <span class="label">Tax (7.5%)</span>
          <span>${window.LuxeApp.formatPrice(tax)}</span>
        </div>
        <div class="coupon-form">
          <input type="text" id="couponInput" class="coupon-input" placeholder="Coupon code...">
          <button class="btn btn-dark btn-sm" id="applyCoupon">Apply</button>
        </div>
        <div class="summary-row total">
          <span class="label">Total</span>
          <span class="amount" id="summaryTotal">${window.LuxeApp.formatPrice(total)}</span>
        </div>
        ${shipping > 0 ? `<p style="font-size:0.78rem;color:var(--text-muted);text-align:center;margin:8px 0">Add ${window.LuxeApp.formatPrice(50000-subtotal)} more for free shipping!</p>` : '<p style="font-size:0.78rem;color:#2ecc71;text-align:center;margin:8px 0">🎉 You qualify for FREE shipping!</p>'}
        <a href="checkout.html" class="btn btn-primary w-100 btn-lg mt-2" style="justify-content:center;width:100%;margin-top:16px">
          <i class="fa-solid fa-lock"></i> Secure Checkout
        </a>
        <div style="display:flex;justify-content:center;gap:12px;margin-top:14px;color:var(--text-muted);font-size:0.75rem">
          <span><i class="fa-brands fa-cc-visa"></i> Visa</span>
          <span><i class="fa-brands fa-cc-mastercard"></i> Mastercard</span>
          <span><i class="fa-solid fa-building-columns"></i> Bank</span>
          <span><i class="fa-solid fa-money-bill"></i> Cash</span>
        </div>
      </div>
    `;
  }

  // Event listeners
  document.querySelectorAll('.cart-qty-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const cart = window.LuxeApp.getCart();
      const key = btn.dataset.key;
      const item = cart.find(i => i.key === key);
      if (!item) return;
      if (btn.dataset.action === 'plus') item.qty++;
      else if (btn.dataset.action === 'minus') {
        item.qty--;
        if (item.qty <= 0) { window.LuxeApp.removeFromCart(key); renderCartPage(); return; }
      }
      window.LuxeApp.saveCart(cart);
      renderCartPage();
    });
  });

  document.querySelectorAll('.cart-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      window.LuxeApp.removeFromCart(btn.dataset.key);
      window.LuxeApp.showToast('Item removed from cart', 'info');
      renderCartPage();
    });
  });

  document.getElementById('clearCartBtn')?.addEventListener('click', () => {
    if (confirm('Clear all items from cart?')) {
      window.LuxeApp.saveCart([]);
      renderCartPage();
    }
  });

  document.getElementById('applyCoupon')?.addEventListener('click', () => {
    const code = document.getElementById('couponInput')?.value.trim().toUpperCase();
    if (code === 'LUXE10') window.LuxeApp.showToast('Coupon applied! 10% discount', 'success');
    else if (code === 'PARFUM20') window.LuxeApp.showToast('Coupon applied! 20% discount', 'success');
    else window.LuxeApp.showToast('Invalid coupon code.', 'error');
  });
}
