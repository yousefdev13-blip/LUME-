const products = [
  { id: 1, name: 'Wool Blend Coat', price: 3450, oldPrice: 4100, tag: 'Editors’ Pick', category: 'Women', color: 'Espresso', size: 'M', description: 'A tailored coat with sculpted shoulders and refined warmth for modern dressing.', image: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=80', imageAlt: 'Model wearing a refined wool coat' },
  { id: 2, name: 'Silk Slip Dress', price: 2180, oldPrice: 2600, tag: 'Limited', category: 'Women', color: 'Ivory', size: 'S', description: 'Soft satin and a fluid silhouette designed for effortless evenings.', image: 'https://images.unsplash.com/photo-1496747611176-843d7a3f2f4f?auto=format&fit=crop&w=900&q=80', imageAlt: 'Elegant satin dress on a mannequin' },
  { id: 3, name: 'Leather Ankle Boots', price: 4200, tag: 'New', category: 'Shoes', color: 'Black', size: 'M', description: 'Sculpted leather boots with a polished and practical finish.', image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=900&q=80', imageAlt: 'Leather ankle boots styled in a minimalist setting' },
  { id: 4, name: 'Cashmere Scarf', price: 1150, tag: 'Warmth', category: 'Accessories', color: 'Camel', size: 'One Size', description: 'A plush wrap designed to soften every layer with quiet luxury.', image: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=80', imageAlt: 'Cashmere scarf styled around a model' },
  { id: 5, name: 'Belted Wool Coat', price: 3450, oldPrice: 4100, tag: 'Signature', category: 'Women', color: 'Espresso', size: 'M', description: 'A sculptural outer layer with a self-tie belt and elegant tailoring.', image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80', imageAlt: 'Tailored wool coat styled for fashion editorial' },
  { id: 6, name: 'Matching Trousers', price: 1780, tag: 'Styled', category: 'Women', color: 'Black', size: 'M', description: 'Tailored trousers that complete the look with a clean profile.', image: 'https://images.unsplash.com/photo-1487412912498-0447578fcca8?auto=format&fit=crop&w=900&q=80', imageAlt: 'Tailored trousers styled with a polished blouse' }
];

const state = {
  cart: JSON.parse(localStorage.getItem('lume-cart') || '[]'),
  wishlist: JSON.parse(localStorage.getItem('lume-wishlist') || '[]'),
  selectedProductId: 1,
  selectedColor: 'Espresso',
  selectedSize: 'M',
  searchTerm: '',
  category: 'All',
  coupon: ''
};

function saveState() {
  localStorage.setItem('lume-cart', JSON.stringify(state.cart));
  localStorage.setItem('lume-wishlist', JSON.stringify(state.wishlist));
}

function formatPrice(value) {
  return `EGP ${value.toLocaleString()}`;
}

function getProductById(productId) {
  return products.find((product) => product.id === Number(productId));
}

function getCartCount() {
  return state.cart.reduce((total, item) => total + item.quantity, 0);
}

function isWishlisted(productId) {
  return state.wishlist.includes(productId);
}

function addToWishlist(productId) {
  if (!state.wishlist.includes(productId)) {
    state.wishlist.push(productId);
    saveState();
  }
}

function removeFromWishlist(productId) {
  state.wishlist = state.wishlist.filter((id) => id !== productId);
  saveState();
}

function addToCart(productId, quantity = 1, options = {}) {
  const existing = state.cart.find((item) => item.id === productId && item.color === options.color && item.size === options.size);
  if (existing) existing.quantity += quantity;
  else state.cart.push({ id: productId, quantity, color: options.color || 'Espresso', size: options.size || 'M' });
  saveState();
  updateHeader();
}

function updateCartQuantity(productId, delta) {
  const item = state.cart.find((entry) => entry.id === productId);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) state.cart = state.cart.filter((entry) => entry.id !== productId);
  saveState();
  updateHeader();
}

function removeFromCart(productId) {
  state.cart = state.cart.filter((entry) => entry.id !== productId);
  saveState();
  updateHeader();
}

function getSubtotal() {
  return state.cart.reduce((total, item) => {
    const product = getProductById(item.id);
    return total + (product ? product.price * item.quantity : 0);
  }, 0);
}

function getDiscountAmount() {
  return state.coupon.trim().toLowerCase() === 'lume10' ? Math.round(getSubtotal() * 0.1) : 0;
}

function getShipping() {
  return getSubtotal() > 0 ? 75 : 0;
}

function getTax() {
  return Math.round((getSubtotal() - getDiscountAmount()) * 0.14);
}

function getGrandTotal() {
  return getSubtotal() - getDiscountAmount() + getShipping() + getTax();
}

function setActiveNav(page) {
  document.querySelectorAll('.nav-link').forEach((link) => {
    const href = link.getAttribute('href') || '';
    let shouldBeActive = false;

    if (page === 'index') shouldBeActive = href.includes('index.html');
    else if (page === 'home') shouldBeActive = href.includes('home.html');
    else if (page === 'product') shouldBeActive = href.includes('product.html');
    else if (page === 'cart') shouldBeActive = href.includes('cart.html');
    else if (page === 'loyalty') shouldBeActive = href.includes('qr loyalty.html');
    else if (page === 'splash') shouldBeActive = href.includes('splash.html');

    link.classList.toggle('active', shouldBeActive);
  });
}


function updateHeaderBadges() {
  // Cart
  const cartBadge = document.querySelector('[data-cart-badge]');
  if (cartBadge) cartBadge.textContent = String(getCartCount());

  // Wishlist
  const wishlistBadge = document.querySelector('[data-wishlist-badge]');
  if (wishlistBadge) wishlistBadge.textContent = String(state.wishlist.length);

  // Notifications (if icon exists)
  const notifBadge = document.querySelector('[data-notifications-badge]');
  if (notifBadge) {
    const count = Number(localStorage.getItem('lume-notifications') || '0');
    notifBadge.textContent = String(count);
  }
}

function updateHeader() {
  updateHeaderBadges();
}

// ============================
// Toast system (no CSS changes required)
// ============================
const Toast = (() => {
  const TYPES = {
    success: { label: 'Success', icon: '✓' },
    error: { label: 'Error', icon: '!' },
    info: { label: 'Info', icon: 'i' }
  };

  function ensureRoot() {
    let root = document.querySelector('[data-toast-root]');
    if (!root) {
      root = document.createElement('div');
      root.setAttribute('data-toast-root', '');
      root.setAttribute('aria-live', 'polite');
      root.setAttribute('aria-relevant', 'additions');
      root.style.position = 'fixed';
      root.style.insetInlineStart = '16px';
      root.style.insetBlockEnd = '16px';
      root.style.zIndex = '9999';
      root.style.display = 'grid';
      root.style.gap = '10px';
      root.style.pointerEvents = 'none';
      document.body.appendChild(root);
    }
    return root;
  }

  function show(type = 'info', message = '') {
    const t = TYPES[type] || TYPES.info;
    const root = ensureRoot();

    const toast = document.createElement('div');
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-label', t.label);
    toast.style.pointerEvents = 'auto';
    toast.style.background = 'rgba(255,255,255,0.7)';
    toast.style.backdropFilter = 'blur(var(--glass-blur))';
    toast.style.webkitBackdropFilter = 'blur(var(--glass-blur))';
    toast.style.border = '1px solid rgba(231,223,211,0.9)';
    toast.style.borderRadius = '999px';
    toast.style.boxShadow = 'var(--shadow-1)';
    toast.style.padding = '10px 14px';
    toast.style.display = 'flex';
    toast.style.alignItems = 'center';
    toast.style.gap = '10px';
    toast.style.maxWidth = 'min(520px, calc(100vw - 32px))';
    toast.style.transform = 'translateY(8px)';
    toast.style.opacity = '0';
    toast.style.transition = 'transform 240ms var(--ease-out), opacity 240ms var(--ease-out)';

    const icon = document.createElement('span');
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = t.icon;
    icon.style.width = '26px';
    icon.style.height = '26px';
    icon.style.borderRadius = '50%';
    icon.style.display = 'grid';
    icon.style.placeItems = 'center';
    icon.style.background = type === 'success' ? 'var(--accent-soft)' : type === 'error' ? 'rgba(180,35,24,0.12)' : 'rgba(180,138,59,0.12)';
    icon.style.color = type === 'success' ? 'var(--success)' : type === 'error' ? 'var(--danger)' : 'var(--accent)';
    icon.style.fontWeight = '900';

    const text = document.createElement('span');
    text.textContent = message;
    text.style.fontWeight = '800';
    text.style.color = 'var(--text)';

    toast.appendChild(icon);
    toast.appendChild(text);
    root.appendChild(toast);

    requestAnimationFrame(() => {
      toast.style.transform = 'translateY(0)';
      toast.style.opacity = '1';
    });

    const duration = type === 'error' ? 3400 : 2600;
    window.setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      window.setTimeout(() => toast.remove(), 260);
    }, duration);
  }

  return {
    success: (msg) => show('success', msg),
    error: (msg) => show('error', msg),
    info: (msg) => show('info', msg)
  };
})();

// ============================
// Skeleton loading helpers
// ============================
function showPageSkeleton() {
  const container = document.getElementById('page-content');
  if (!container) return;
  container.innerHTML = `
    <div class="skeleton" role="status" aria-label="Loading" aria-live="polite"></div>
    <div style="height:14px;"></div>
    <div class="skeleton" role="status" aria-label="Loading" aria-live="polite"></div>
  `;
}

function ensureSkeletonState(page) {
  const container = document.getElementById('page-content');
  if (!container) return;
  container.setAttribute('data-loading', 'true');
  // If we already have static HTML for some pages, don't wipe it.
  if (container.children.length === 0) showPageSkeleton();
}

function endSkeletonState() {
  const container = document.getElementById('page-content');
  if (!container) return;
  container.removeAttribute('data-loading');
}

// ============================
// Modal base (DOM-light)
// ============================
let modalState = { open: false, lastFocus: null };
function ensureModalRoot() {
  let root = document.querySelector('[data-modal-root]');
  if (!root) {
    root = document.createElement('div');
    root.setAttribute('data-modal-root', '');
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-hidden', 'true');
    root.tabIndex = -1;

    // Always visible above everything; never rely on CSS from elsewhere.
    root.style.position = 'fixed';
    root.style.inset = '0';
    root.style.zIndex = '100000';
    root.style.display = 'grid';
    root.style.placeItems = 'center';
    root.style.padding = '20px';
    root.style.background = 'rgba(0,0,0,0.18)';
    root.style.backdropFilter = 'blur(6px)';
    root.style.webkitBackdropFilter = 'blur(6px)';

    // Prevent modal from getting hidden by parent overflow styles.
    root.style.overflow = 'auto';


    const panel = document.createElement('div');
    panel.setAttribute('data-modal-panel', '');
    panel.style.width = 'min(720px, 100%)';
    panel.style.borderRadius = 'var(--radius-xl)';
    panel.style.border = '1px solid rgba(231,223,211,0.9)';
    panel.style.background = 'rgba(255,255,255,0.75)';
    panel.style.backdropFilter = 'blur(var(--glass-blur))';
    panel.style.webkitBackdropFilter = 'blur(var(--glass-blur))';
    panel.style.boxShadow = 'var(--shadow-2)';
    panel.style.padding = '18px';

    root.appendChild(panel);
    document.body.appendChild(root);
  }
  return root;
}

function openModal(html, { ariaLabel = 'Modal' } = {}) {
  const root = ensureModalRoot();
  const panel = root.querySelector('[data-modal-panel]');
  if (!panel) return;

  modalState.lastFocus = document.activeElement;
  modalState.open = true;

  root.setAttribute('aria-hidden', 'false');
  root.setAttribute('aria-label', ariaLabel);

  // Hard-guarantee panel renders visibly (some pages may apply conflicting styles)
  panel.style.display = 'block';
  panel.style.opacity = '1';
  panel.style.maxHeight = 'calc(100vh - 40px)';
  panel.style.overflow = 'auto';

  panel.innerHTML = html;


  // focus first focusable
  const focusable = panel.querySelector('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])');
  (focusable || panel).focus?.();
}

function closeModal() {
  const root = ensureModalRoot();
  const panel = root.querySelector('[data-modal-panel]');
  if (panel) panel.innerHTML = '';

  modalState.open = false;
  root.setAttribute('aria-hidden', 'true');

  if (modalState.lastFocus && typeof modalState.lastFocus.focus === 'function') {
    modalState.lastFocus.focus();
  }
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modalState.open) {
    e.preventDefault();
    closeModal();
  }
});

rootClickGuard();
function rootClickGuard() {
  document.addEventListener('click', (e) => {
    const root = document.querySelector('[data-modal-root]');
    if (!root) return;
    const isOpen = root.getAttribute('aria-hidden') === 'false';
    if (!isOpen) return;
    const panel = root.querySelector('[data-modal-panel]');
    if (!panel) return;
    if (!panel.contains(e.target)) closeModal();
  });
}

// ============================
// Lazy loading via IntersectionObserver (non-breaking)
// ============================
function setupLazyLoading(root = document) {
  const candidates = Array.from(root.querySelectorAll('img[data-src]'));
  if (!candidates.length) return;

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const img = entry.target;
          const src = img.getAttribute('data-src');
          if (!src) return;
          img.setAttribute('loading', 'lazy');
          img.src = src;
          img.removeAttribute('data-src');
          observer.unobserve(img);
        });
      },
      { rootMargin: '120px 0px', threshold: 0.01 }
    );

    candidates.forEach((img) => io.observe(img));
  } else {
    // fallback
    candidates.forEach((img) => {
      const src = img.getAttribute('data-src');
      if (!src) return;
      img.setAttribute('loading', 'lazy');
      img.src = src;
      img.removeAttribute('data-src');
    });
  }
}

// ============================
// Smooth page transitions + keyboard-friendly link handling
// ============================
function getInternalLinkTarget(a) {
  if (!a || !a.getAttribute) return null;
  const href = a.getAttribute('href') || '';
  if (!href || href.startsWith('#')) return null;
  if (!href.endsWith('.html')) return null;
  if (href.includes('://')) return null;
  return href;
}

function routeTo(url) {
  // Apply animation on the page-content container if present.
  const container = document.getElementById('page-content');
  if (container) {
    container.classList.remove('fade-up');
    container.classList.add('fade-up');
  }
  window.location.href = url;
}

function interceptInternalLinks() {
  document.addEventListener('click', (e) => {
    const a = e.target && e.target.closest ? e.target.closest('a') : null;
    const href = getInternalLinkTarget(a);
    if (!href) return;
    // Let new tab / modifier keys through.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank') return;

    e.preventDefault();
    routeTo(href);
  });
}

function setActiveNav(page) {
  // Active nav across all pages
  const map = {
    index: ['index.html'],
    home: ['home.html'],
    categories: ['categories.html'],
    search: ['search.html', 'search-results.html'],
    newArrivals: [],
    bestSellers: [],
    sale: [],
    product: ['product.html'],
    productList: ['product-list.html'],
    wishlist: ['wishlist.html'],
    cart: ['cart.html'],
    checkout: ['checkout.html'],
    shipping: ['shipping-address.html'],
    payment: ['payment.html'],
    orderSuccess: ['order-success.html'],
    trackOrder: ['order-tracking.html'],
    orderHistory: ['order-history.html'],
    orderDetails: ['order-details.html'],
    profile: ['profile.html'],
    settings: ['settings.html'],
    notifications: ['notifications.html'],
    offers: ['offers.html'],
    coupons: ['coupons.html'],
    about: ['about.html'],
    faq: ['faq.html'],
    privacy: ['privacy-policy.html'],
    terms: ['terms-conditions.html'],
    contact: ['contact-us.html'],
    emptyCart: ['empty-cart.html'],
    emptyWishlist: ['empty-wishlist.html'],
    error404: ['error-404.html'],
    loyalty: ['qr loyalty.html'],
    splash: ['splash.html']
  };

  const bodyPage = page || document.body.getAttribute('data-page') || 'home';
  const targets = map[bodyPage] || [
    bodyPage + '.html',
    bodyPage === 'index' ? 'index.html' : null
  ].filter(Boolean);

  document.querySelectorAll('.nav-link').forEach((link) => {
    const href = link.getAttribute('href') || '';
    const shouldBeActive = targets.some((t) => href.includes(t));
    link.classList.toggle('active', shouldBeActive);
  });
}

// ============================
// Page render routing (keep existing renderers; add safe others)
// ============================
function detectPage() {
  return document.body.getAttribute('data-page') || 'home';
}

function init() {
  const page = detectPage();

  // Skeleton + badges early
  ensureSkeletonState(page);
  setActiveNav(page);
  updateHeader();

  // route transition animation
  const pageContent = document.getElementById('page-content');
  if (pageContent) {
    setTimeout(() => setRouteEnterAnimation(pageContent), 0);
  }

  // Render only the pages already supported by current render functions.
  // Others rely on their static HTML content.
  if (page === 'home') renderHome();
  else if (page === 'index') renderIndex();
  else if (page === 'product') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('id')) state.selectedProductId = Number(params.get('id'));
    state.selectedColor = 'Espresso';
    state.selectedSize = 'M';
    renderProduct();
  } else if (page === 'cart') renderCart();
  else if (page === 'loyalty') renderLoyalty();
  else if (page === 'splash') renderSplash();

  // End skeleton after render attempt
  endSkeletonState();

  // Lazy images: data-src only
  setupLazyLoading(document);

  // Keyboard accessibility: focus management
  const main = document.getElementById('page-content');
  if (main) {
    // Ensure main gets focus for keyboard users when content is swapped.
    // Only if it is focusable.
    if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
    // avoid scrolling
    main.focus({ preventScroll: true });
  }

  interceptInternalLinks();
}

function injectSharedFooter() {
  const root = document.querySelector('[data-footer-inject]');
  if (!root) return;

  fetch('./footer.html')
    .then((r) => r.text())
    .then((html) => {
      root.innerHTML = html;
      const yearEl = root.querySelector('#year');
      if (yearEl) yearEl.textContent = new Date().getFullYear();
    })
    .catch(() => {
      // keep page usable even if footer template fails to load
    });
}

// Shared footer injection (Phase 1)
document.addEventListener('DOMContentLoaded', () => {
  injectSharedFooter();
  init();
});

// More (☰) menu (secondary pages)
// NOTE: nav-more.js registers itself on DOMContentLoaded.


function renderHome() {
  const container = document.getElementById('page-content');
  if (!container) return;

  container.removeAttribute('data-loading');


  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(state.searchTerm.toLowerCase());
    const matchesCategory = state.category === 'All' || product.category === state.category;
    return matchesSearch && matchesCategory;
  });

  container.innerHTML = `
    <section class="hero" aria-labelledby="hero-title">
      <div>
        <p class="eyebrow">New season essentials</p>
        <h1 id="hero-title">A refined wardrobe for everyday confidence.</h1>
        <p>Curated layers, polished accessories, and modern silhouettes designed to move from morning to evening.</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="product.html?id=5">Shop the edit</a>
          <a class="btn btn-secondary" href="cart.html">View bag</a>
        </div>
      </div>
      <div class="hero-media">
        <img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80" alt="Editorial fashion styling with elegant outerwear">
        <span class="hero-badge">Curated for the season</span>
      </div>
    </section>

    <section class="section" aria-label="Product discovery">
      <div class="section-header">
        <div>
          <p class="eyebrow">Discover</p>
          <h2 class="section-title">Find your next favourite piece</h2>
        </div>

        <div class="search-field" role="search">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.3-4.3"/></svg>
          <label class="sr-only" for="search-input">Search products</label>
          <input id="search-input" type="search" placeholder="Search products" value="${state.searchTerm}">
        </div>
      </div>

      <div class="chip-row" id="category-filter" aria-label="Product categories">
        <button class="chip ${state.category === 'All' ? 'active' : ''}" data-category="All" type="button">All</button>
        <button class="chip ${state.category === 'Women' ? 'active' : ''}" data-category="Women" type="button">Women</button>
        <button class="chip ${state.category === 'Shoes' ? 'active' : ''}" data-category="Shoes" type="button">Shoes</button>
        <button class="chip ${state.category === 'Accessories' ? 'active' : ''}" data-category="Accessories" type="button">Accessories</button>
      </div>

      <div class="product-grid" style="margin-top:18px;">
        ${filteredProducts.map((product) => `
          <article class="product-card">
            <div class="product-media">
              <img src="${product.image}" alt="${product.imageAlt}">
              <button class="wishlist-btn ${isWishlisted(product.id) ? 'active' : ''}" data-wishlist="${product.id}" type="button" aria-label="Toggle wishlist for ${product.name}">♡</button>
            </div>

            <div class="product-body">
              <div class="product-meta" style="display:flex; justify-content:space-between; gap:8px; align-items:center;">
                <span class="tag">${product.tag}</span>
                <span style="color:var(--muted); font-size:0.84rem;">${product.category}</span>
              </div>
              <h3 style="margin:0; font-size:1rem;">${product.name}</h3>
              <p style="font-size:0.92rem;">${product.description}</p>
              <div class="price-row">
                <span class="price">${formatPrice(product.price)}</span>
                ${product.oldPrice ? `<span class="old-price">${formatPrice(product.oldPrice)}</span>` : ''}
              </div>
              <div class="button-row">
                <a class="btn btn-secondary" href="product.html?id=${product.id}">View details</a>
              </div>
            </div>
          </article>
        `).join('') || '<div class="empty-state" style="grid-column:1 / -1;">No products match your search.</div>'}
      </div>
    </section>

    <section class="card" aria-label="Newsletter signup">
      <div class="section-header">
        <div>
          <p class="eyebrow">Stay in the loop</p>
          <h2>Receive first access to new arrivals.</h2>
        </div>
      </div>

      <form id="newsletter-form" class="button-row" novalidate>
        <input id="newsletter-email" type="email" placeholder="Your email address" required style="min-width:260px; height:46px; padding:0 14px; border:1px solid var(--border); border-radius:999px; background:var(--surface);">
        <button class="btn btn-primary" type="submit">Join now</button>
      </form>
      <div id="newsletter-message" class="form-message" style="margin-top:10px; color:var(--success);" aria-live="polite"></div>
    </section>
  `;

  container.querySelector('#search-input')?.addEventListener('input', (event) => {
    state.searchTerm = event.target.value;
    renderHome();
  });

  container.querySelectorAll('#category-filter .chip').forEach((button) => {
    button.addEventListener('click', () => {
      state.category = button.getAttribute('data-category');
      renderHome();
    });
  });

  container.querySelectorAll('[data-wishlist]').forEach((button) => {
    button.addEventListener('click', () => {
      const productId = Number(button.getAttribute('data-wishlist'));
      if (isWishlisted(productId)) removeFromWishlist(productId);
      else addToWishlist(productId);
      renderHome();
    });
  });

  container.querySelector('#newsletter-form')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const input = container.querySelector('#newsletter-email');
    const message = container.querySelector('#newsletter-message');

    if (!input || !input.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
      if (message) {
        message.textContent = 'Please enter a valid email address.';
        message.style.color = 'var(--accent)';
      }
      return;
    }

    if (message) {
      message.textContent = 'Thanks for subscribing. We will be in touch soon.';
      message.style.color = 'var(--success)';
    }
    input.value = '';
  });
}

function renderProduct() {
  const container = document.getElementById('page-content');
  if (!container) return;
  container.removeAttribute('data-loading');


  const product = getProductById(state.selectedProductId);
  if (!product) {
    container.innerHTML = '<section class="empty-state"><h2>Product not found</h2><p>The requested product is unavailable.</p></section>';
    return;
  }

  const relatedProducts = products.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 3);

  container.innerHTML = `
    <section class="product-layout" aria-label="Product details">
      <div class="image-stack">
        <div class="image-card"><img src="${product.image}" alt="${product.imageAlt}"></div>
        <div class="image-card"><img src="https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1000&q=80" alt="Editorial styling shot"></div>
      </div>

      <div class="card">
        <div class="product-hero">
          <span class="tag">${product.tag}</span>
          <h1>${product.name}</h1>

          <div class="price-row">
            <span class="price">${formatPrice(product.price)}</span>
            ${product.oldPrice ? `<span class="old-price">${formatPrice(product.oldPrice)}</span>` : ''}
          </div>

          <p>${product.description}</p>

          <div style="margin-top:14px">
            <p style="font-weight:700; margin-bottom:10px;">Colour</p>
            <div class="chip-row">
              ${['Espresso','Ivory','Black','Camel'].map((color) => `
                <button class="color-option ${state.selectedColor === color ? 'active' : ''}" type="button" data-color="${color}" style="background:${color === 'Espresso' ? '#171410' : color === 'Ivory' ? '#d9cfbd' : color === 'Black' ? '#111' : '#8b7355'}"></button>
              `).join('')}
            </div>
          </div>

          <div style="margin-top:14px">
            <p style="font-weight:700; margin-bottom:10px;">Size</p>
            <div class="chip-row">
              ${['XS','S','M','L','XL'].map((size) => `
                <button class="size-option ${state.selectedSize === size ? 'active' : ''}" type="button" data-size="${size}">${size}</button>
              `).join('')}
            </div>
          </div>

          <div class="button-row">
            <button class="btn btn-primary" id="add-to-cart-btn" type="button">Add to bag</button>
            <button class="btn btn-secondary" id="wishlist-btn" type="button">${isWishlisted(product.id) ? 'Remove from wishlist' : 'Add to wishlist'}</button>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-header">
        <div>
          <p class="eyebrow">Complete the look</p>
          <h2 class="section-title">You may also like</h2>
        </div>
      </div>

      <div class="product-grid">
        ${relatedProducts.map((item) => `
          <article class="product-card">
            <div class="product-media"><img src="${item.image}" alt="${item.imageAlt}"></div>
            <div class="product-body">
              <h3 style="margin:0; font-size:1rem;">${item.name}</h3>
              <div class="price-row"><span class="price">${formatPrice(item.price)}</span></div>
              <div class="button-row"><a class="btn btn-secondary" href="product.html?id=${item.id}">Explore</a></div>
            </div>
          </article>
        `).join('')}
      </div>
    </section>
  `;

  container.querySelectorAll('.color-option').forEach((button) => {
    button.addEventListener('click', () => {
      state.selectedColor = button.getAttribute('data-color');
      renderProduct();
    });
  });

  container.querySelectorAll('.size-option').forEach((button) => {
    button.addEventListener('click', () => {
      state.selectedSize = button.getAttribute('data-size');
      renderProduct();
    });
  });

  container.querySelector('#add-to-cart-btn')?.addEventListener('click', () => {
    addToCart(product.id, 1, { color: state.selectedColor, size: state.selectedSize });
    window.location.href = 'cart.html';
  });

  container.querySelector('#wishlist-btn')?.addEventListener('click', () => {
    if (isWishlisted(product.id)) removeFromWishlist(product.id);
    else addToWishlist(product.id);
    renderProduct();
  });
}

function renderCart() {
  const container = document.getElementById('page-content');
  if (!container) return;
  container.removeAttribute('data-loading');


  if (!state.cart.length) {
    container.innerHTML = '<section class="empty-state"><h2>Your bag is empty</h2><p>Browse our latest essentials and add a few favourites to your bag.</p><div class="button-row" style="justify-content:center; margin-top:18px;"><a class="btn btn-primary" href="home.html">Continue shopping</a></div></section>';
    return;
  }

  const cartItems = state.cart.map((item) => {
    const product = getProductById(item.id);
    if (!product) return '';

    return `
      <article class="cart-item">
        <div class="cart-item__main">
          <div class="cart-item__thumb"><img src="${product.image}" alt="${product.imageAlt}"></div>
          <div>
            <h3 style="margin:0 0 4px;">${product.name}</h3>
            <p>${item.color} · ${item.size}</p>
            <p style="font-weight:700; margin-top:6px;">${formatPrice(product.price * item.quantity)}</p>
          </div>
        </div>

        <div style="display:flex; flex-direction:column; align-items:flex-end; gap:10px;">
          <button class="btn btn-secondary" type="button" data-remove="${product.id}">Remove</button>
          <div class="quantity-control" role="group" aria-label="Quantity controls">
            <button type="button" data-qty="${product.id}" data-delta="-1" aria-label="Decrease quantity">−</button>
            <span aria-live="polite">${item.quantity}</span>
            <button type="button" data-qty="${product.id}" data-delta="1" aria-label="Increase quantity">+</button>
          </div>
        </div>
      </article>`;
  }).join('');

  container.innerHTML = `
    <section class="cart-layout" aria-label="Cart">
      <div>
        <div class="section-header">
          <div>
            <p class="eyebrow">Your bag</p>
            <h2 class="section-title">Items ready to checkout</h2>
          </div>
        </div>

        <div style="display:flex; flex-direction:column; gap:14px;">${cartItems}</div>
      </div>

      <aside class="summary-card">
        <h2 style="margin:0 0 10px; font-size:1.25rem;">Order summary</h2>
        <div class="summary-row"><span>Subtotal</span><span>${formatPrice(getSubtotal())}</span></div>
        <div class="summary-row"><span>Shipping</span><span>${formatPrice(getShipping())}</span></div>
        <div class="summary-row"><span>Discount</span><span>${getDiscountAmount() ? `-${formatPrice(getDiscountAmount())}` : '—'}</span></div>
        <div class="summary-row"><span>Tax</span><span>${formatPrice(getTax())}</span></div>
        <div class="summary-row total"><span>Total</span><span>${formatPrice(getGrandTotal())}</span></div>
        <div class="button-row">
          <button class="btn btn-primary" type="button" data-open-checkout-modal>
            إتمام الطلب
          </button>
        </div>
      </aside>
    </section>
  `;


  container.querySelectorAll('[data-qty]').forEach((button) => {
    button.addEventListener('click', () => {
      updateCartQuantity(Number(button.getAttribute('data-qty')), Number(button.getAttribute('data-delta')));
      renderCart();
    });
  });

  container.querySelectorAll('[data-remove]').forEach((button) => {
    button.addEventListener('click', () => {
      removeFromCart(Number(button.getAttribute('data-remove')));
      renderCart();
    });
  });

  // Inline Checkout (no modal) — open a checkout section below the cart
  container.querySelector('[data-open-checkout-modal]')?.addEventListener('click', () => {
    openInlineCheckout();
  });
}



function renderLoyalty() {
  const container = document.getElementById('page-content');
  if (!container) return;
  container.removeAttribute('data-loading');


  container.innerHTML = `
    <section class="loyalty-card" aria-label="Loyalty QR">
      <div>
        <p class="eyebrow">Loyalty programme</p>
        <h2>Stay rewarded with every purchase.</h2>
        <p>Scan your member code at checkout or use your digital pass online to unlock a richer experience.</p>
      </div>

      <div class="panel" style="background:rgba(255,255,255,0.1); border-color:rgba(255,255,255,0.14); color:#fff;">
        <div style="display:grid; gap:4px;">
          <span>Member points</span>
          <strong style="font-size:1.8rem; font-family:var(--font-display);">220</strong>
        </div>
      </div>

      <div class="panel" style="background:rgba(255,255,255,0.1); border-color:rgba(255,255,255,0.14); color:#fff;">
        <p>Enjoy early access to launches, complimentary shipping, and a birthday gift each year.</p>
      </div>
    </section>
  `;
}

function renderSplash() {
  const container = document.getElementById('page-content');
  if (!container) return;
  container.removeAttribute('data-loading');


  container.innerHTML = `
    <section class="empty-state" aria-label="Order confirmation">
      <p class="eyebrow">Order confirmed</p>
      <h2>Your purchase has been placed.</h2>
      <p>We will share a confirmation email shortly and update your delivery timeline in real time.</p>
      <div class="button-row" style="justify-content:center; margin-top:18px;">
        <a class="btn btn-primary" href="home.html">Continue shopping</a>
      </div>
    </section>
  `;
}

function renderIndex() {
  const container = document.getElementById('page-content');
  if (!container) return;

  container.innerHTML = `
    <section class="hero" aria-label="Welcome">
      <div>
        <p class="eyebrow">LUME Studio</p>
        <h1>Modern essentials for everyday dressing.</h1>
        <p>Browse the full collection and discover polished staples with timeless character.</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="home.html">Explore the store</a>
          <a class="btn btn-secondary" href="cart.html">Open bag</a>
        </div>
      </div> 
      <div class="hero-media">
        <img src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=80" alt="Fashion editorial image showing refined wardrobe pieces">
      </div>
    </section>
  `;
}

function setRouteEnterAnimation(container) {
  if (!container) return;
  container.classList.remove('fade-up');
  // next frame to allow reflow
  requestAnimationFrame(() => {
    container.classList.add('fade-up');
  });
}

function lazyLoadImages(root = document) {
  root.querySelectorAll('img[data-src]').forEach((img) => {
    const src = img.getAttribute('data-src');
    if (!src) return;
    img.setAttribute('loading', 'lazy');
    img.src = src;
    img.removeAttribute('data-src');
  });
}

function validateCheckoutForm(data) {
  const requiredStrings = [
    ['fullName', data.fullName],
    ['phone', data.phone],
    ['governorate', data.governorate],
    ['city', data.city],
    ['address', data.address]
  ];

  for (const [key, val] of requiredStrings) {
    if (!String(val || '').trim()) {
      return { ok: false, message: 'يرجى إكمال جميع الحقول الأساسية.' };
    }
  }

  const phoneOk = /^[0-9+\s]{7,20}$/.test(String(data.phone || '').trim());
  if (!phoneOk) return { ok: false, message: 'رقم الهاتف غير صحيح.' };

  if (!['cod', 'instapay', 'visa'].includes(data.paymentMethod)) {
    return { ok: false, message: 'يرجى اختيار طريقة الدفع.' };
  }

  return { ok: true };
}

function generateOrderNumber() {
  // Simple local-only order number; replace with backend later.
  const part = Math.floor(100000 + Math.random() * 900000);
  const date = new Date();
  const y = String(date.getFullYear());
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `LUME-${y}${m}${d}-${part}`;
}

function buildInvoiceHtml({ orderNumber, fullName, phone, address, paymentMethod, items, totals }) {
  const rows = items
    .map((it) => {
      const lineTotal = it.productPrice * it.quantity;
      return `
        <tr>
          <td style="padding:10px 8px; border-bottom:1px solid rgba(0,0,0,0.08);">${it.name}</td>
          <td style="padding:10px 8px; border-bottom:1px solid rgba(0,0,0,0.08);">${it.color} · ${it.size}</td>
          <td style="padding:10px 8px; border-bottom:1px solid rgba(0,0,0,0.08); text-align:center;">${it.quantity}</td>
          <td style="padding:10px 8px; border-bottom:1px solid rgba(0,0,0,0.08); text-align:right;">${formatPrice(lineTotal)}</td>
        </tr>
      `;
    })
    .join('');

  const pmLabel = paymentMethod === 'cod' ? 'الدفع عند الاستلام' : paymentMethod === 'instapay' ? 'InstaPay' : 'Visa';

  return `
    <div style="font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial; direction: rtl; padding: 18px; line-height: 1.6;">
      <div style="display:flex; justify-content:space-between; gap:16px; align-items:flex-start;">
        <div>
          <div style="font-weight:900; font-size:20px;">LUME</div>
          <div style="color:#666; font-weight:700;">WEAR THE MOMENT</div>
        </div>
        <div style="text-align:left;">
          <div style="font-weight:900;">فاتورة إلكترونية مبسطة</div>
          <div style="color:#666; font-weight:700;">رقم الطلب: ${orderNumber}</div>
        </div>
      </div>

      <hr style="border:none; border-top:1px solid rgba(0,0,0,0.08); margin:16px 0;" />

      <div style="display:grid; grid-template-columns: 1fr 1fr; gap:12px;">
        <div>
          <div style="font-weight:900; margin-bottom:6px;">بيانات العميل</div>
          <div><span style="color:#666; font-weight:700;">الاسم:</span> ${fullName}</div>
          <div><span style="color:#666; font-weight:700;">الهاتف:</span> ${phone}</div>
          <div><span style="color:#666; font-weight:700;">العنوان:</span> ${address}</div>
        </div>
        <div>
          <div style="font-weight:900; margin-bottom:6px;">طريقة الدفع</div>
          <div>${pmLabel}</div>
        </div>
      </div>

      <table style="width:100%; border-collapse:collapse; margin-top:14px;">
        <thead>
          <tr>
            <th style="padding:10px 8px; color:#444; text-align:right; border-bottom:1px solid rgba(0,0,0,0.08);">المنتج</th>
            <th style="padding:10px 8px; color:#444; text-align:right; border-bottom:1px solid rgba(0,0,0,0.08);">الاختيار</th>
            <th style="padding:10px 8px; color:#444; text-align:center; border-bottom:1px solid rgba(0,0,0,0.08);">الكمية</th>
            <th style="padding:10px 8px; color:#444; text-align:right; border-bottom:1px solid rgba(0,0,0,0.08);">الإجمالي</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>

      <div style="margin-top:14px; display:grid; gap:6px; max-width:360px; margin-inline-start:auto;">
        <div style="display:flex; justify-content:space-between; font-weight:800;">
          <span style="color:#666;">Subtotal</span><span>${formatPrice(totals.subtotal)}</span>
        </div>
        <div style="display:flex; justify-content:space-between; font-weight:800;">
          <span style="color:#666;">Shipping</span><span>${formatPrice(totals.shipping)}</span>
        </div>
        <div style="display:flex; justify-content:space-between; font-weight:800;">
          <span style="color:#666;">Discount</span><span>${totals.discount ? '-' + formatPrice(totals.discount) : '—'}</span>
        </div>
        <div style="display:flex; justify-content:space-between; font-weight:800;">
          <span style="color:#666;">Tax</span><span>${formatPrice(totals.tax)}</span>
        </div>
        <div style="display:flex; justify-content:space-between; font-weight:900; font-size:16px; padding-top:8px; border-top:1px solid rgba(0,0,0,0.08);">
          <span>Total</span><span>${formatPrice(totals.grandTotal)}</span>
        </div>
      </div>

      <div style="margin-top:16px; color:#666; font-weight:700; font-size:12.5px;">
        * الفاتورة الإلكترونية مبسطة لأغراض العرض. يمكن ربطها بخادم لاحقاً.
      </div>
    </div>
  `;
}

function openCheckoutModal() {
  // Kept for compatibility but not used anymore.
  // Inline checkout is implemented instead.
  if (!state.cart.length) return;


  const totals = {
    subtotal: getSubtotal(),
    shipping: getShipping(),
    discount: getDiscountAmount(),
    tax: getTax(),
    grandTotal: getGrandTotal()
  };

  const modalHtml = `
    <div style="display:flex; justify-content:space-between; gap:12px; align-items:flex-start;">
      <div>
        <div class="eyebrow" style="margin-bottom:6px;">Checkout</div>
        <div style="font-family:var(--font-display); font-size:1.35rem; font-weight:900;">إتمام الطلب</div>
        <div style="margin-top:6px; color:var(--muted); font-weight:700; font-size:0.95rem;">املأ بيانات العميل ثم أكد الطلب.</div>
      </div>
      <button type="button" class="icon-button" aria-label="Close" data-close-modal style="border:none; background:transparent; cursor:pointer;">
        <span aria-hidden="true" style="font-size:1.4rem; font-weight:1000;">✕</span>
      </button>
    </div>

    <div style="margin-top:14px; display:grid; grid-template-columns: 1.15fr 0.85fr; gap:14px; align-items:start;">
      <form id="checkout-form" class="stack" style="gap:12px;">
        <div class="row" style="display:grid; grid-template-columns: 1fr 1fr; gap:12px;">
          <div class="field">
            <label for="fullName" class="sr-only">الاسم بالكامل</label>
            <input id="fullName" name="fullName" placeholder="الاسم بالكامل" required autocomplete="name" />
          </div>
          <div class="field">
            <label for="phone" class="sr-only">رقم الهاتف</label>
            <input id="phone" name="phone" placeholder="رقم الهاتف" required inputmode="tel" autocomplete="tel" />
          </div>
        </div>

        <div class="row" style="display:grid; grid-template-columns: 1fr 1fr; gap:12px;">
          <div class="field">
            <label for="governorate" class="sr-only">المحافظة</label>
            <input id="governorate" name="governorate" placeholder="المحافظة" required />
          </div>
          <div class="field">
            <label for="city" class="sr-only">المدينة</label>
            <input id="city" name="city" placeholder="المدينة" required />
          </div>
        </div>

        <div class="field">
          <label for="address" class="sr-only">العنوان بالتفصيل</label>
          <textarea id="address" name="address" rows="3" placeholder="العنوان بالتفصيل" required></textarea>
        </div>

        <div class="field">
          <label for="notes" class="sr-only">ملاحظات على الطلب</label>
          <textarea id="notes" name="notes" rows="2" placeholder="ملاحظات على الطلب (اختياري)"></textarea>
        </div>

        <div class="field">
          <div style="font-weight:900; margin-bottom:8px;">طريقة الدفع</div>
          <div class="payment-grid" style="display:grid; grid-template-columns: 1fr 1fr; gap:10px;">
            ${[
              ['cod', 'الدفع عند الاستلام', 'Pay on delivery'],
              ['instapay', 'InstaPay', 'Instant transfer'],
              ['visa', 'Visa', 'Card payment']
            ]
              .map(([key, label]) => {
                const checked = key === 'cod' ? 'checked' : '';
                return `
                  <label class="card" style="padding:12px 12px; border-radius: var(--radius-xl); cursor:pointer; display:flex; gap:10px; align-items:flex-start; background: rgba(255,255,255,0.35); border:1px solid rgba(231,223,211,0.6); backdrop-filter: blur(var(--glass-blur));">
                    <input type="radio" name="paymentMethod" value="${key}" ${checked} style="margin-top:4px;" />
                    <div>
                      <div style="font-weight:900;">${label}</div>
                      <div style="margin-top:4px; color:var(--muted); font-weight:700; font-size:0.9rem;">${key === 'cod' ? 'تأكيد عند الاستلام' : key === 'instapay' ? 'تحويل سريع' : 'بطاقة دفع آمنة'}</div>
                    </div>
                  </label>
                `;
              })
              .join('')}
          </div>
        </div>

        <div class="row" style="display:flex; gap:10px; flex-wrap:wrap; margin-top:2px;">
          <button class="btn btn-secondary" type="button" data-close-modal-2 style="flex:1; min-width:140px;">إلغاء</button>
          <button class="btn btn-primary" type="submit" style="flex:1; min-width:180px;">تأكيد الطلب</button>
        </div>

        <div id="checkout-form-message" class="form-message" aria-live="polite" style="color:var(--accent); font-weight:800; min-height:22px;"></div>
      </form>

      <aside class="stack" style="gap:12px;">
        <div class="glass-card" style="padding:14px;">
          <div style="font-weight:900; margin-bottom:10px;">ملخص الطلب</div>
          <div style="display:grid; gap:8px;">
            <div style="display:flex; justify-content:space-between; gap:12px;"><span style="color:var(--muted); font-weight:800;">الإجمالي</span><span style="font-weight:1000;">${formatPrice(totals.grandTotal)}</span></div>
            <div style="display:flex; justify-content:space-between; gap:12px;"><span style="color:var(--muted); font-weight:800;">المنتجات</span><span style="font-weight:1000;">${state.cart.reduce((t,i)=>t+i.quantity,0)}</span></div>
          </div>
        </div>

        <div class="glass-card" style="padding:14px;">
          <div style="font-weight:900; margin-bottom:10px;">المنتجات المطلوبة</div>
          <div class="stack" style="gap:10px; max-height: 280px; overflow:auto; padding-right:6px;">
            ${state.cart
              .map((it) => {
                const product = getProductById(it.id);
                if (!product) return '';
                return `
                  <div style="display:flex; gap:10px; align-items:center;">
                    <img src="${product.image}" alt="${product.imageAlt}" style="width:54px; height:54px; object-fit:cover; border-radius: 14px;" />
                    <div style="flex:1;">
                      <div style="font-weight:1000; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${product.name}</div>
                      <div style="color:var(--muted); font-weight:800; font-size:0.9rem;">${it.color} · ${it.size}</div>
                      <div style="margin-top:4px; font-weight:1000;">x${it.quantity} · ${formatPrice(product.price * it.quantity)}</div>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
      </aside>
    </div>

    <div id="invoice-print-wrap" style="display:none;">
      <div id="invoice-html"></div>
    </div>
  `;

  openModal(modalHtml, { ariaLabel: 'Checkout modal' });

  const root = document.querySelector('[data-modal-root]');
  const panel = root ? root.querySelector('[data-modal-panel]') : null;
  if (!panel) return;

  // Close handlers
  panel.querySelectorAll('[data-close-modal],[data-close-modal-2]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal());
  });

  // style inputs quickly using existing classes? We'll set minimal styles inline.
  const inputs = panel.querySelectorAll('input, textarea');
  inputs.forEach((el) => {
    el.style.width = '100%';
    el.style.height = el.tagName.toLowerCase() === 'textarea' ? '' : '46px';
    el.style.padding = '0 14px';
    el.style.border = '1px solid var(--border)';
    el.style.borderRadius = 'var(--radius-xl)';
    el.style.background = 'var(--surface)';
    el.style.backdropFilter = 'blur(var(--glass-blur))';
    el.style.webkitBackdropFilter = 'blur(var(--glass-blur))';
    el.style.fontWeight = '800';
    el.style.color = 'var(--text)';
    el.style.outline = 'none';
  });

  panel.querySelector('#checkout-form')?.addEventListener('submit', (e) => {
    e.preventDefault();

    const data = {
      fullName: panel.querySelector('#fullName')?.value || '',
      phone: panel.querySelector('#phone')?.value || '',
      governorate: panel.querySelector('#governorate')?.value || '',
      city: panel.querySelector('#city')?.value || '',
      address: panel.querySelector('#address')?.value || '',
      notes: panel.querySelector('#notes')?.value || '',
      paymentMethod: panel.querySelector('input[name="paymentMethod"]:checked')?.value || 'cod'
    };

    const check = validateCheckoutForm(data);
    const msgEl = panel.querySelector('#checkout-form-message');
    if (!check.ok) {
      if (msgEl) msgEl.textContent = check.message;
      return;
    }
    if (msgEl) msgEl.textContent = '';

    const orderNumber = generateOrderNumber();

    const fullAddress = `${data.governorate}, ${data.city} — ${data.address}`.trim();

    const items = state.cart.map((it) => {
      const p = getProductById(it.id);
      return {
        name: p ? p.name : 'Unknown',
        productPrice: p ? p.price : 0,
        quantity: it.quantity,
        color: it.color,
        size: it.size
      };
    });

    const totals = {
      subtotal: getSubtotal(),
      shipping: getShipping(),
      discount: getDiscountAmount(),
      tax: getTax(),
      grandTotal: getGrandTotal()
    };

    const order = {
      orderNumber,
      createdAt: new Date().toISOString(),
      customer: {
        fullName: data.fullName.trim(),
        phone: data.phone.trim(),
        governorate: data.governorate.trim(),
        city: data.city.trim(),
        address: fullAddress,
        notes: data.notes.trim(),
        paymentMethod: data.paymentMethod
      },
      items,
      totals
    };

    // Save order locally
    const historyKey = 'lume-orders';
    const history = JSON.parse(localStorage.getItem(historyKey) || '[]');
    history.unshift(order);
    localStorage.setItem(historyKey, JSON.stringify(history));

    // Build invoice (simple HTML string)
    const invoiceHtml = buildInvoiceHtml({
      orderNumber,
      fullName: order.customer.fullName,
      phone: order.customer.phone,
      address: order.customer.address,
      paymentMethod: order.customer.paymentMethod,
      items: order.items,
      totals: order.totals
    });

    // Prepare whatsapp message (replace number later)
    const storePhone = localStorage.getItem('lume-store-phone') || '+20117526092';

    const pmLabel = order.customer.paymentMethod === 'cod' ? 'الدفع عند الاستلام' : order.customer.paymentMethod === 'instapay' ? 'InstaPay' : 'Visa';

    const productsText = order.items
      .map((it) => `• ${it.name} — ${it.color} · ${it.size} — الكمية: ${it.quantity}`)
      .join('\n');

    const whatsappText = `مرحبا فريق LUME 👋\n\nرقم الطلب: ${order.orderNumber}\nاسم العميل: ${order.customer.fullName}\nرقم الهاتف: ${order.customer.phone}\n\nالعنوان كامل: ${order.customer.address}\n\nالمنتجات المطلوبة:\n${productsText}\n\nالسعر الإجمالي: ${formatPrice(order.totals.grandTotal)}\nطريقة الدفع: ${pmLabel}\n`;

    const encoded = encodeURIComponent(whatsappText);
    const waUrl = `https://wa.me/${storePhone.replace(/\D/g, '')}?text=${encoded}`;

    // Show confirmation modal
    const confirmHtml = `
      <div style="display:flex; justify-content:space-between; gap:12px; align-items:flex-start;">
        <div>
          <div class="eyebrow" style="margin-bottom:6px;">تم الاستلام</div>
          <div style="font-family:var(--font-display); font-size:1.35rem; font-weight:1000;">شكراً لطلبك</div>
          <div style="margin-top:6px; color:var(--muted); font-weight:800;">رقم الطلب: <span style="color:var(--accent); font-weight:1000;">${order.orderNumber}</span></div>
        </div>
        <button type="button" class="icon-button" aria-label="Close" data-close-modal-x style="border:none; background:transparent; cursor:pointer;">
          <span aria-hidden="true" style="font-size:1.4rem; font-weight:1000;">✕</span>
        </button>
      </div>

      <div class="stack" style="gap:12px; margin-top:14px;">
        <div class="glass-card" style="padding:14px;">
          <div style="font-weight:1000; margin-bottom:8px;">فاتورة إلكترونية (عرض)</div>
          <div style="max-height: 260px; overflow:auto; border-radius: var(--radius-xl); border:1px solid rgba(231,223,211,0.8); background: rgba(255,255,255,0.35);">
            ${invoiceHtml}
          </div>
        </div>

        <div class="row" style="display:flex; gap:10px; flex-wrap:wrap;">
          <a class="btn btn-secondary" href="${waUrl}" target="_blank" rel="noopener" style="flex:1; min-width:160px; text-decoration:none; display:flex; justify-content:center; align-items:center; gap:10px;">
            <span aria-hidden="true">💬</span> فتح واتساب
          </a>
          <button class="btn btn-primary" type="button" id="print-invoice" style="flex:1; min-width:160px;">طباعة الفاتورة</button>
        </div>

        <div style="color:var(--muted); font-weight:800; font-size:0.92rem;">
          سيتم حفظ بيانات الطلب محلياً على جهازك. يمكنك ربطه لاحقاً بسيرفر لإدارة الطلبات بشكل احترافي.
        </div>
      </div>
    `;

    openModal(confirmHtml, { ariaLabel: 'Order confirmation' });

    const root2 = document.querySelector('[data-modal-root]');
    const panel2 = root2 ? root2.querySelector('[data-modal-panel]') : null;
    if (!panel2) return;

    panel2.querySelectorAll('[data-close-modal-x]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal());
    });

    panel2.querySelector('#print-invoice')?.addEventListener('click', () => {
      // Print invoice html in a new window
      const w = window.open('', '_blank');
      if (!w) {
        Toast.error('منع المتصفح فتح نافذة الطباعة.');
        return;
      }
      w.document.open();
      w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Invoice ${order.orderNumber}</title></head><body>${invoiceHtml}</body></html>`);
      w.document.close();
      w.focus();
      w.print();
    });

    // Clear cart after placing order
    state.cart = [];
    saveState();
    updateHeader();
    closeModal();

    // After success, navigate to payment success page (splash.html)
    // (This is the page the user should see after pressing "تأكيد الطلب".)
    window.location.href = 'splash.html';
  });
}


function init() {
  const page = document.body.getAttribute('data-page') || 'home';
  setActiveNav(page);
  updateHeader();


  const pageContent = document.getElementById('page-content');
  if (pageContent) {
    pageContent.setAttribute('data-loading', 'true');
    setTimeout(() => {
      pageContent.removeAttribute('data-loading');
      setRouteEnterAnimation(pageContent);
    }, 180);
  }

  if (page === 'home') renderHome();

  else if (page === 'product') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('id')) state.selectedProductId = Number(params.get('id'));
    state.selectedColor = 'Espresso';
    state.selectedSize = 'M';

    renderProduct();
  }
  else if (page === 'cart') renderCart();
  else if (page === 'loyalty') renderLoyalty();
  else if (page === 'splash') renderSplash();
  else if (page === 'index') renderIndex();

  // After render, enable lazy images and any micro animations
  setTimeout(() => lazyLoadImages(document), 250);
}


document.addEventListener('DOMContentLoaded', init);

