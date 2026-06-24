/* ===================================================================
   Mini E-Commerce Store — frontend logic
   Plain ES6+, no frameworks. Talks to the Spring Boot API over fetch().
   =================================================================== */

const API_BASE = 'http://localhost:8080/api';

/** @type {Array<Object>} */
let products = [];
/** @type {Array<Object>} */
let categories = [];
/** @type {Map<number, {id:number,name:string,price:number,imageUrl:string,stock:number,quantity:number}>} */
const cart = new Map();
let activeCategoryId = null;

// ---- DOM refs (populated once the document is ready) ----
const dom = {};

document.addEventListener('DOMContentLoaded', init);

async function init() {
  cacheDomRefs();
  attachStaticEventListeners();

  await Promise.all([loadCategories(), loadProducts()]);

  renderCategoryChips();
  renderProducts();
  updateCartUI();
}

function cacheDomRefs() {
  dom.filterChips = document.getElementById('filterChips');
  dom.productGrid = document.getElementById('productGrid');
  dom.resultCount = document.getElementById('resultCount');
  dom.emptyState = document.getElementById('emptyState');

  dom.cartTrigger = document.getElementById('cartTrigger');
  dom.cartBadge = document.getElementById('cartBadge');
  dom.cartDrawer = document.getElementById('cartDrawer');
  dom.overlay = document.getElementById('overlay');
  dom.closeCart = document.getElementById('closeCart');
  dom.cartItems = document.getElementById('cartItems');
  dom.cartEmptyMsg = document.getElementById('cartEmptyMsg');
  dom.cartTotal = document.getElementById('cartTotal');
  dom.checkoutBtn = document.getElementById('checkoutBtn');

  dom.checkoutModal = document.getElementById('checkoutModal');
  dom.closeCheckout = document.getElementById('closeCheckout');
  dom.checkoutForm = document.getElementById('checkoutForm');
  dom.modalSummary = document.getElementById('modalSummary');
  dom.placeOrderBtn = document.getElementById('placeOrderBtn');

  dom.toastContainer = document.getElementById('toastContainer');
}

function attachStaticEventListeners() {
  dom.cartTrigger.addEventListener('click', openCart);
  dom.closeCart.addEventListener('click', closeCart);
  dom.overlay.addEventListener('click', () => {
    closeCart();
    closeCheckout();
  });

  dom.checkoutBtn.addEventListener('click', openCheckout);
  dom.closeCheckout.addEventListener('click', closeCheckout);
  dom.checkoutForm.addEventListener('submit', handleCheckoutSubmit);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCart();
      closeCheckout();
    }
  });
}

/* ===================================================================
   DATA LOADING
   =================================================================== */

async function loadCategories() {
  try {
    const res = await fetch(`${API_BASE}/categories`);
    if (!res.ok) throw new Error('Failed to load categories');
    categories = await res.json();
  } catch (err) {
    console.error(err);
    categories = [];
    showToast('Could not load categories. Is the backend running?', 'error');
  }
}

async function loadProducts(categoryId = null) {
  try {
    const url = categoryId
      ? `${API_BASE}/products?categoryId=${categoryId}`
      : `${API_BASE}/products`;

    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to load products');
    products = await res.json();
  } catch (err) {
    console.error(err);
    products = [];
    showToast('Could not load products. Is the backend running?', 'error');
  }
}

/* ===================================================================
   RENDERING — category chips
   =================================================================== */

function renderCategoryChips() {
  const allChip = chipHTML(null, 'All');
  const categoryChips = categories.map((c) => chipHTML(c.id, c.name)).join('');
  dom.filterChips.innerHTML = allChip + categoryChips;

  dom.filterChips.querySelectorAll('.nav-chip').forEach((chip) => {
    chip.addEventListener('click', async () => {
      const id = chip.dataset.categoryId ? Number(chip.dataset.categoryId) : null;
      activeCategoryId = id;

      dom.filterChips.querySelectorAll('.nav-chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');

      dom.productGrid.innerHTML = skeletonHTML();
      await loadProducts(id);
      renderProducts();
    });
  });
}

function chipHTML(categoryId, label) {
  const isActive = categoryId === activeCategoryId;
  const idAttr = categoryId !== null ? `data-category-id="${categoryId}"` : '';
  return `<button type="button" class="nav-chip${isActive ? ' active' : ''}" ${idAttr}>${escapeHtml(label)}</button>`;
}

function skeletonHTML() {
  return Array.from({ length: 4 }).map(() => '<div class="skeleton-card"></div>').join('');
}

/* ===================================================================
   RENDERING — product grid
   =================================================================== */

function renderProducts() {
  dom.resultCount.textContent = `${products.length} item${products.length === 1 ? '' : 's'}`;

  if (products.length === 0) {
    dom.productGrid.innerHTML = '';
    dom.emptyState.hidden = false;
    return;
  }

  dom.emptyState.hidden = true;
  dom.productGrid.innerHTML = products.map(productCardHTML).join('');

  dom.productGrid.querySelectorAll('.btn-add').forEach((btn) => {
    btn.addEventListener('click', () => addToCart(Number(btn.dataset.productId)));
  });
}

function productCardHTML(product) {
  const outOfStock = product.stock <= 0;
  const inCart = cart.get(product.id);
  const remaining = product.stock - (inCart ? inCart.quantity : 0);
  const disabled = outOfStock || remaining <= 0;

  return `
    <article class="product-card${outOfStock ? ' is-out-of-stock' : ''}" data-product-id="${product.id}">
      <div class="product-image-wrap">
        <img src="${escapeHtml(product.imageUrl || '')}" alt="${escapeHtml(product.name)}" loading="lazy" />
        <span class="category-tag">${escapeHtml(product.categoryName || '')}</span>
        ${outOfStock ? '<span class="stock-tag">Out of stock</span>' : ''}
      </div>
      <div class="product-info">
        <h3 class="product-name">${escapeHtml(product.name)}</h3>
        <p class="product-desc">${escapeHtml(product.description || '')}</p>
        <div class="product-footer">
          <span class="product-price">${formatCurrency(product.price)}</span>
          <button type="button" class="btn-add" data-product-id="${product.id}" ${disabled ? 'disabled' : ''}>
            ${outOfStock ? 'Sold out' : 'Add to cart'}
          </button>
        </div>
      </div>
    </article>
  `;
}

/* ===================================================================
   CART STATE
   =================================================================== */

function addToCart(productId) {
  const product = products.find((p) => p.id === productId);
  if (!product) return;

  const existing = cart.get(productId);
  const currentQty = existing ? existing.quantity : 0;

  if (currentQty + 1 > product.stock) {
    showToast(`Only ${product.stock} unit(s) of "${product.name}" available.`, 'error');
    return;
  }

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.set(productId, {
      id: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
      stock: product.stock,
      quantity: 1,
    });
  }

  updateCartUI(true);
  renderProducts(); // refresh "remaining stock vs in-cart" disabled state
}

function changeQuantity(productId, delta) {
  const line = cart.get(productId);
  if (!line) return;

  const next = line.quantity + delta;

  if (next <= 0) {
    cart.delete(productId);
  } else if (next > line.stock) {
    showToast(`Only ${line.stock} unit(s) of "${line.name}" available.`, 'error');
    return;
  } else {
    line.quantity = next;
  }

  updateCartUI();
  renderProducts();
}

function removeFromCart(productId) {
  cart.delete(productId);
  updateCartUI();
  renderProducts();
}

function cartTotal() {
  let total = 0;
  for (const line of cart.values()) {
    total += line.price * line.quantity;
  }
  return total;
}

function cartItemCount() {
  let count = 0;
  for (const line of cart.values()) count += line.quantity;
  return count;
}

/* ===================================================================
   RENDERING — cart drawer
   =================================================================== */

function updateCartUI(pulse = false) {
  const count = cartItemCount();

  dom.cartBadge.textContent = count;
  dom.cartBadge.classList.toggle('is-empty', count === 0);

  if (pulse) {
    dom.cartBadge.classList.remove('pulse');
    // Force reflow so the animation can re-trigger on consecutive adds.
    void dom.cartBadge.offsetWidth;
    dom.cartBadge.classList.add('pulse');
  }

  renderCartDrawer();
}

function renderCartDrawer() {
  if (cart.size === 0) {
    dom.cartItems.innerHTML = '<p class="cart-empty-msg">Your cart is empty. Add something you like.</p>';
    dom.checkoutBtn.disabled = true;
  } else {
    dom.cartItems.innerHTML = Array.from(cart.values()).map(cartLineHTML).join('');
    dom.checkoutBtn.disabled = false;

    dom.cartItems.querySelectorAll('[data-action="increase"]').forEach((btn) =>
      btn.addEventListener('click', () => changeQuantity(Number(btn.dataset.productId), 1)));

    dom.cartItems.querySelectorAll('[data-action="decrease"]').forEach((btn) =>
      btn.addEventListener('click', () => changeQuantity(Number(btn.dataset.productId), -1)));

    dom.cartItems.querySelectorAll('[data-action="remove"]').forEach((btn) =>
      btn.addEventListener('click', () => removeFromCart(Number(btn.dataset.productId))));
  }

  dom.cartTotal.textContent = formatCurrency(cartTotal());
}

function cartLineHTML(line) {
  return `
    <div class="cart-line" data-product-id="${line.id}">
      <img src="${escapeHtml(line.imageUrl || '')}" alt="${escapeHtml(line.name)}" />
      <div class="cart-line-info">
        <p class="cart-line-name">${escapeHtml(line.name)}</p>
        <p class="cart-line-price">${formatCurrency(line.price)} each</p>
      </div>
      <div class="qty-control">
        <button type="button" class="qty-btn" data-action="decrease" data-product-id="${line.id}" aria-label="Decrease quantity">&minus;</button>
        <span class="qty-value">${line.quantity}</span>
        <button type="button" class="qty-btn" data-action="increase" data-product-id="${line.id}" aria-label="Increase quantity">&plus;</button>
      </div>
      <button type="button" class="remove-line" data-action="remove" data-product-id="${line.id}" aria-label="Remove item">Remove</button>
    </div>
  `;
}

/* ===================================================================
   DRAWER / MODAL TOGGLES
   =================================================================== */

function openCart() {
  dom.cartDrawer.classList.add('is-open');
  dom.overlay.classList.add('is-visible');
  dom.cartDrawer.setAttribute('aria-hidden', 'false');
}

function closeCart() {
  dom.cartDrawer.classList.remove('is-open');
  if (!dom.checkoutModal.classList.contains('is-open')) {
    dom.overlay.classList.remove('is-visible');
  }
  dom.cartDrawer.setAttribute('aria-hidden', 'true');
}

function openCheckout() {
  if (cart.size === 0) return;
  renderCheckoutSummary();
  dom.checkoutModal.classList.add('is-open');
  dom.overlay.classList.add('is-visible');
  dom.checkoutModal.setAttribute('aria-hidden', 'false');
}

function closeCheckout() {
  dom.checkoutModal.classList.remove('is-open');
  if (!dom.cartDrawer.classList.contains('is-open')) {
    dom.overlay.classList.remove('is-visible');
  }
  dom.checkoutModal.setAttribute('aria-hidden', 'true');
}

function renderCheckoutSummary() {
  const count = cartItemCount();
  dom.modalSummary.innerHTML = `
    <span>${count} item${count === 1 ? '' : 's'}</span>
    <span>${formatCurrency(cartTotal())}</span>
  `;
}

/* ===================================================================
   CHECKOUT SUBMISSION
   =================================================================== */

async function handleCheckoutSubmit(event) {
  event.preventDefault();

  if (cart.size === 0) return;

  const formData = new FormData(dom.checkoutForm);
  const payload = {
    customerName: formData.get('customerName').trim(),
    customerEmail: formData.get('customerEmail').trim(),
    shippingAddress: formData.get('shippingAddress').trim(),
    items: Array.from(cart.values()).map((line) => ({
      productId: line.id,
      quantity: line.quantity,
    })),
  };

  setPlacingOrder(true);

  try {
    const res = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const body = await res.json();

    if (!res.ok) {
      // Backend returns a uniform { message, fieldErrors } error envelope.
      const message = body.message || 'Could not place the order. Please try again.';
      showToast(message, 'error');
      return;
    }

    showToast(`Order #${body.id} confirmed — thank you!`, 'success');
    cart.clear();
    dom.checkoutForm.reset();
    closeCheckout();
    closeCart();
    updateCartUI();
    await loadProducts(activeCategoryId); // stock has changed server-side
    renderProducts();

  } catch (err) {
    console.error(err);
    showToast('Network error — is the backend running on :8080?', 'error');
  } finally {
    setPlacingOrder(false);
  }
}

function setPlacingOrder(isPlacing) {
  dom.placeOrderBtn.disabled = isPlacing;
  dom.placeOrderBtn.querySelector('.btn-label').textContent = isPlacing ? 'Placing order…' : 'Place order';
}

/* ===================================================================
   TOASTS
   =================================================================== */

function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  dom.toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('is-leaving');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  }, 3500);
}

/* ===================================================================
   UTILITIES
   =================================================================== */

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount || 0);
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str ?? '';
  return div.innerHTML;
}
