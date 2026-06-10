// ============================================================
//  MAVN E-Commerce Store — store.js
//  Handles: products data, cart, filters, toast, drawer
// ============================================================

// ── Product Data ─────────────────────────────────────────────
const products = [
  { id: 1,  name: 'Linen Oversized Tee',    brand: 'MAVN Basics',  price: 1299, original: null, emoji: '👕', tag: 'new',        tagLabel: 'New',        color: '#f0efea', rating: 4.8, reviews: 142, discount: null },
  { id: 2,  name: 'Wide-Leg Trousers',      brand: 'MAVN Studio',  price: 2499, original: 3499, emoji: '👖', tag: 'sale',       tagLabel: 'Sale',       color: '#eaeaf0', rating: 4.7, reviews: 89,  discount: '-28%' },
  { id: 3,  name: 'Structured Tote Bag',    brand: 'MAVN Leather', price: 3799, original: null, emoji: '👜', tag: 'bestseller', tagLabel: 'Bestseller', color: '#f0ece6', rating: 4.9, reviews: 215, discount: null },
  { id: 4,  name: 'Minimal Sneakers',       brand: 'MAVN Foot',    price: 4299, original: null, emoji: '👟', tag: 'new',        tagLabel: 'New',        color: '#f4f4f0', rating: 4.6, reviews: 76,  discount: null },
  { id: 5,  name: 'Ribbed Knit Cardigan',   brand: 'MAVN Knits',   price: 2199, original: 2899, emoji: '🧥', tag: 'sale',       tagLabel: 'Sale',       color: '#f0eae8', rating: 4.7, reviews: 133, discount: '-24%' },
  { id: 6,  name: 'Ceramic Bead Necklace',  brand: 'MAVN Jewels',  price: 899,  original: null, emoji: '📿', tag: 'bestseller', tagLabel: 'Bestseller', color: '#f8f0ee', rating: 4.8, reviews: 301, discount: null },
  { id: 7,  name: 'Canvas Crossbody',       brand: 'MAVN Bags',    price: 1899, original: null, emoji: '🎒', tag: 'new',        tagLabel: 'New',        color: '#eef0ec', rating: 4.5, reviews: 54,  discount: null },
  { id: 8,  name: 'Silk Slip Dress',        brand: 'MAVN Studio',  price: 3299, original: 4299, emoji: '👗', tag: 'sale',       tagLabel: 'Sale',       color: '#f0ecf4', rating: 4.9, reviews: 178, discount: '-23%' },
];

// ── State ─────────────────────────────────────────────────────
let cart = [];
let activeFilter = 'all';

// ── Helpers ───────────────────────────────────────────────────
/**
 * Format a number as Indian Rupee string, e.g. 1299 → "₹1,299"
 * @param {number} n
 * @returns {string}
 */
function formatINR(n) {
  return '₹' + n.toLocaleString('en-IN');
}

/**
 * Return the CSS class name for a product tag string.
 * @param {'new'|'sale'|'bestseller'} tag
 * @returns {string}
 */
function tagClass(tag) {
  if (tag === 'new')        return 'tag-new';
  if (tag === 'sale')       return 'tag-sale';
  return 'tag-bestseller';
}

/**
 * Build a star-rating string, e.g. rating 4.8 → "★★★★☆"
 * @param {number} rating
 * @returns {string}
 */
function starsHTML(rating) {
  const full  = Math.floor(rating);
  const empty = 5 - full;
  return '★'.repeat(full) + '☆'.repeat(empty);
}

// ── Filter ────────────────────────────────────────────────────
/**
 * Return the filtered product list based on activeFilter.
 * @returns {object[]}
 */
function getFilteredProducts() {
  if (activeFilter === 'all')         return products;
  if (activeFilter === 'new')         return products.filter(p => p.tag === 'new');
  if (activeFilter === 'bestsellers') return products.filter(p => p.tag === 'bestseller');
  if (activeFilter === 'under1999')   return products.filter(p => p.price < 1999);
  if (activeFilter === 'sale')        return products.filter(p => p.tag === 'sale');
  return products;
}

// ── Render Products ───────────────────────────────────────────
/**
 * Render the product grid to #productGrid.
 */
function renderProducts() {
  const grid = document.getElementById('productGrid');
  if (!grid) return;

  const list = getFilteredProducts();

  if (list.length === 0) {
    grid.innerHTML = '<p style="color:var(--muted);grid-column:1/-1;text-align:center;padding:3rem 0;">No products match this filter.</p>';
    return;
  }

  grid.innerHTML = list.map(p => `
    <div class="product-card">
      <div class="product-img-wrap">
        <div class="product-img" style="background:${p.color}">${p.emoji}</div>
        <span class="product-tag ${tagClass(p.tag)}">${p.tagLabel}</span>
        <button class="wishlist-btn" onclick="toggleWishlist(this, ${p.id})" title="Wishlist">♡</button>
        <button class="quick-add" onclick="addToCart(${p.id})">+ Add to cart</button>
      </div>
      <div class="product-info">
        <div class="product-brand">${p.brand}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-price">
          <span class="price-current">${formatINR(p.price)}</span>
          ${p.original ? `<span class="price-original">${formatINR(p.original)}</span><span class="price-pct">${p.discount}</span>` : ''}
        </div>
        <div class="product-rating">
          <span class="stars">${starsHTML(p.rating)}</span>
          <span class="rating-count">(${p.reviews})</span>
        </div>
      </div>
    </div>
  `).join('');
}

// ── Wishlist ──────────────────────────────────────────────────
const wishlist = new Set();

/**
 * Toggle wishlist heart icon for a product.
 * @param {HTMLElement} btn
 * @param {number} id
 */
function toggleWishlist(btn, id) {
  if (wishlist.has(id)) {
    wishlist.delete(id);
    btn.textContent = '♡';
    btn.style.background = '';
  } else {
    wishlist.add(id);
    btn.textContent = '♥';
    btn.style.background = '#ffe0e0';
    showToast('Added to wishlist ♥');
  }
}

// ── Cart ──────────────────────────────────────────────────────
/**
 * Add a product to the cart by id. Opens the drawer.
 * @param {number} id
 */
function addToCart(id) {
  const p        = products.find(x => x.id === id);
  const existing = cart.find(x => x.id === id);

  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...p, qty: 1 });
  }

  updateCartUI();
  showToast(`${p.emoji} "${p.name}" added to cart`);
  openCartDrawer();
}

/**
 * Change quantity of a cart item. Removes item if qty reaches 0.
 * @param {number} id
 * @param {number} delta  +1 or -1
 */
function changeQty(id, delta) {
  const idx = cart.findIndex(x => x.id === id);
  if (idx === -1) return;

  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) cart.splice(idx, 1);

  updateCartUI();
}

/**
 * Remove a cart item entirely.
 * @param {number} id
 */
function removeFromCart(id) {
  cart = cart.filter(x => x.id !== id);
  updateCartUI();
  showToast('Item removed from cart');
}

/**
 * Clear the entire cart.
 */
function clearCart() {
  cart = [];
  updateCartUI();
  showToast('Cart cleared');
}

/**
 * Compute cart totals.
 * @returns {{ count: number, subtotal: number }}
 */
function getCartTotals() {
  return {
    count:    cart.reduce((s, x) => s + x.qty, 0),
    subtotal: cart.reduce((s, x) => s + x.price * x.qty, 0),
  };
}

// ── Cart UI ───────────────────────────────────────────────────
/**
 * Repaint the cart drawer and nav badge.
 */
function updateCartUI() {
  const { count, subtotal } = getCartTotals();

  // Badge
  const badge = document.getElementById('cartCount');
  if (badge) badge.textContent = count;

  const itemsEl  = document.getElementById('cartItems');
  const footerEl = document.getElementById('cartFooter');
  if (!itemsEl) return;

  if (cart.length === 0) {
    itemsEl.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">🛍️</div>
        <p>Your cart is empty</p>
      </div>`;
    if (footerEl) footerEl.style.display = 'none';
    return;
  }

  itemsEl.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-img">${item.emoji}</div>
      <div class="cart-item-details">
        <div class="cart-item-brand">${item.brand}</div>
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-meta">Size: M &nbsp;·&nbsp; Color: Default</div>
        <div class="cart-item-row">
          <div class="qty-ctrl">
            <button class="qty-btn" onclick="changeQty(${item.id}, -1)">−</button>
            <span class="qty-val">${item.qty}</span>
            <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
          </div>
          <div style="display:flex;align-items:center;gap:10px;">
            <span class="item-price">${formatINR(item.price * item.qty)}</span>
            <button onclick="removeFromCart(${item.id})" title="Remove" style="background:none;border:none;color:#aaa;font-size:16px;cursor:pointer;">✕</button>
          </div>
        </div>
      </div>
    </div>
  `).join('');

  if (footerEl) {
    document.getElementById('cartTotal').textContent = formatINR(subtotal);
    footerEl.style.display = 'block';
  }
}

// ── Cart Drawer ───────────────────────────────────────────────
function openCartDrawer() {
  document.getElementById('cartDrawer')?.classList.add('open');
  document.getElementById('overlay')?.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCartDrawer() {
  document.getElementById('cartDrawer')?.classList.remove('open');
  document.getElementById('overlay')?.classList.remove('open');
  document.body.style.overflow = '';
}

// ── Toast ─────────────────────────────────────────────────────
let toastTimer = null;

/**
 * Show a brief toast notification.
 * @param {string} msg
 * @param {number} [duration=2800]  ms before auto-dismiss
 */
function showToast(msg, duration = 2800) {
  const t = document.getElementById('toast');
  if (!t) return;

  t.textContent = msg;
  t.classList.add('show');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), duration);
}

// ── Filter Buttons ────────────────────────────────────────────
/**
 * Bind click handlers to all .filter-btn elements.
 */
function initFilters() {
  const filterMap = {
    'All':           'all',
    'New In':        'new',
    'Bestsellers':   'bestsellers',
    'Under ₹1,999':  'under1999',
    'Sale':          'sale',
  };

  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => {
        b.classList.remove('active', 'active-accent');
      });
      btn.classList.add('active-accent');

      activeFilter = filterMap[btn.textContent.trim()] || 'all';
      renderProducts();
    });
  });
}

// ── Newsletter ────────────────────────────────────────────────
function initNewsletter() {
  const btn = document.querySelector('.email-row button');
  const inp = document.querySelector('.email-row input');
  if (!btn || !inp) return;

  btn.addEventListener('click', () => {
    const email = inp.value.trim();
    if (!email || !email.includes('@')) {
      showToast('Please enter a valid email address.');
      return;
    }
    showToast(`✅ Subscribed! Welcome to MAVN.`);
    inp.value = '';
  });

  inp.addEventListener('keydown', e => {
    if (e.key === 'Enter') btn.click();
  });
}

// ── Wishlist Button Styles ────────────────────────────────────
function initWishlistButtons() {
  // Handled inline via toggleWishlist(); no extra init needed.
}

// ── Init ──────────────────────────────────────────────────────
/**
 * Bootstrap everything once the DOM is ready.
 */
function init() {
  renderProducts();
  updateCartUI();
  initFilters();
  initNewsletter();

  document.getElementById('openCart')?.addEventListener('click', openCartDrawer);
  document.getElementById('closeCart')?.addEventListener('click', closeCartDrawer);
  document.getElementById('overlay')?.addEventListener('click', closeCartDrawer);

  // Keyboard: close drawer on Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeCartDrawer();
  });
}

document.addEventListener('DOMContentLoaded', init);
