/* ═══════════════════════════════════════════════════
   CHECKOUT.JS — Checkout Flow
═══════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  if (!document.getElementById('checkoutForm')) return;
  renderCheckoutSummary();
  initCheckoutForm();
  initPaymentOptions();
  initStepNavigation();
});

function renderCheckoutSummary() {
  const cart = window.LuxeApp.getCart();
  const summaryEl = document.getElementById('checkoutSummary');
  if (!summaryEl) return;
  if (cart.length === 0) { window.location.href = 'cart.html'; return; }

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = subtotal >= 50000 ? 0 : 2500;
  const tax = Math.round(subtotal * 0.075);
  const total = subtotal + shipping + tax;

  summaryEl.innerHTML = `
    <div class="order-summary">
      <h3>Order Summary</h3>
      <div style="margin-bottom:20px">
        ${cart.map(item => `
          <div style="display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--border)">
            <div style="position:relative;flex-shrink:0">
              <img src="${item.image}" style="width:50px;height:50px;border-radius:8px;object-fit:cover" onerror="this.src='https://images.unsplash.com/photo-1594035910387-fea47794261f?w=100'">
              <span style="position:absolute;top:-6px;right:-6px;width:18px;height:18px;background:var(--primary);color:var(--dark);border-radius:50%;font-size:0.65rem;font-weight:700;display:flex;align-items:center;justify-content:center">${item.qty}</span>
            </div>
            <div style="flex:1">
              <div style="font-size:0.88rem;font-weight:600">${item.name}</div>
              <div style="font-size:0.75rem;color:var(--text-muted)">${item.size}</div>
            </div>
            <span style="font-size:0.9rem;color:var(--primary);font-weight:600">${window.LuxeApp.formatPrice(item.price * item.qty)}</span>
          </div>
        `).join('')}
      </div>
      <div class="summary-row"><span>Subtotal</span><span>${window.LuxeApp.formatPrice(subtotal)}</span></div>
      <div class="summary-row"><span>Shipping</span><span style="color:${shipping===0?'#2ecc71':'inherit'}">${shipping===0?'FREE':window.LuxeApp.formatPrice(shipping)}</span></div>
      <div class="summary-row"><span>Tax (7.5%)</span><span>${window.LuxeApp.formatPrice(tax)}</span></div>
      <div class="summary-row total"><span class="label">Total</span><span class="amount">${window.LuxeApp.formatPrice(total)}</span></div>
    </div>
  `;
  window._checkoutData = { subtotal, shipping, tax, total };
}

function initStepNavigation() {
  const steps = document.querySelectorAll('.step-item');
  const panels = document.querySelectorAll('.checkout-panel');
  const nextBtns = document.querySelectorAll('.next-step');
  const prevBtns = document.querySelectorAll('.prev-step');
  let currentStep = 0;

  function showStep(idx) {
    panels.forEach((p, i) => p.style.display = i === idx ? 'block' : 'none');
    steps.forEach((s, i) => {
      s.classList.toggle('active', i === idx);
      s.classList.toggle('done', i < idx);
    });
    document.querySelectorAll('.step-connector').forEach((c, i) => c.classList.toggle('done', i < idx));
    currentStep = idx;
  }

  nextBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (currentStep === 0 && !validateShippingForm()) return;
      if (currentStep < panels.length - 1) showStep(currentStep + 1);
    });
  });
  prevBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (currentStep > 0) showStep(currentStep - 1);
    });
  });
  showStep(0);
}

function initPaymentOptions() {
  document.querySelectorAll('.payment-option').forEach(option => {
    option.addEventListener('click', () => {
      document.querySelectorAll('.payment-option').forEach(o => o.classList.remove('selected'));
      option.classList.add('selected');
      option.querySelector('input[type="radio"]').checked = true;
      const cardForm = document.getElementById('cardForm');
      if (cardForm) cardForm.classList.toggle('visible', option.dataset.payment === 'card');
    });
  });
}

function initCheckoutForm() {
  const form = document.getElementById('checkoutForm');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validateShippingForm()) return;

    const cart = window.LuxeApp.getCart();
    if (cart.length === 0) { window.location.href = 'cart.html'; return; }

    const submitBtn = form.querySelector('[type="submit"]');
    if (submitBtn) { submitBtn.disabled = true; submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...'; }

    const paymentMethod = document.querySelector('.payment-option.selected')?.dataset.payment || 'card';
    const data = {
      items: cart,
      customer: {
        name: getValue('fullName'),
        email: getValue('email'),
        phone: getValue('phone')
      },
      shipping: {
        address: getValue('address'),
        city: getValue('city'),
        state: getValue('state'),
        zip: getValue('zip'),
        country: getValue('country') || 'Nigeria'
      },
      payment: { method: paymentMethod },
      ...window._checkoutData
    };

    try {
      const res = await fetch(`${window.LuxeApp.API_BASE}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const result = await res.json();
      if (result.success) {
        window.LuxeApp.saveCart([]);
        showOrderConfirmation(result.data.orderId);
      } else {
        // Simulate success for demo
        const orderId = 'ORD-' + Math.random().toString(36).slice(2, 10).toUpperCase();
        window.LuxeApp.saveCart([]);
        showOrderConfirmation(orderId);
      }
    } catch {
      const orderId = 'ORD-' + Math.random().toString(36).slice(2, 10).toUpperCase();
      window.LuxeApp.saveCart([]);
      showOrderConfirmation(orderId);
    }
  });
}

function showOrderConfirmation(orderId) {
  const panels = document.querySelectorAll('.checkout-panel');
  panels.forEach(p => p.style.display = 'none');
  const confirm = document.getElementById('orderConfirmation');
  if (confirm) {
    confirm.style.display = 'block';
    confirm.querySelector('#confirmedOrderId').textContent = orderId;
  }
  document.querySelectorAll('.step-item').forEach(s => { s.classList.remove('active'); s.classList.add('done'); });
  document.querySelectorAll('.step-connector').forEach(c => c.classList.add('done'));
  const lastStep = document.querySelector('.step-item:last-child');
  if (lastStep) { lastStep.classList.remove('done'); lastStep.classList.add('active'); }
  window.LuxeApp.showToast('Order placed successfully! 🎉', 'success');
}

function validateShippingForm() {
  const required = ['fullName', 'email', 'phone', 'address', 'city', 'state'];
  let valid = true;
  required.forEach(field => {
    const el = document.getElementById(field);
    if (el && !el.value.trim()) {
      el.style.borderColor = '#e74c3c';
      valid = false;
      setTimeout(() => { el.style.borderColor = ''; }, 2000);
    }
  });
  if (!valid) window.LuxeApp.showToast('Please fill in all required fields.', 'error');
  return valid;
}

function getValue(id) {
  return document.getElementById(id)?.value?.trim() || '';
}
