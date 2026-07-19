(() => {
  const MENU_ID = 'lume-more-menu-root';

  function ensureMoreMenuRoot() {
    let root = document.getElementById(MENU_ID);
    if (root) return root;

    root = document.createElement('div');
    root.id = MENU_ID;
    root.setAttribute('data-more-menu-root', '');
    root.style.position = 'fixed';
    root.style.inset = '0';
    root.style.zIndex = '9999';
    root.style.display = 'none';
    root.style.background = 'rgba(0,0,0,0.18)';
    root.style.backdropFilter = 'blur(6px)';
    root.style.webkitBackdropFilter = 'blur(6px)';

    const panel = document.createElement('div');
    panel.setAttribute('data-more-menu-panel', '');
    panel.style.position = 'absolute';
    panel.style.insetInlineStart = '16px';
    panel.style.insetInlineEnd = '16px';
    panel.style.insetBlockStart = '84px';
    panel.style.borderRadius = 'var(--radius-xl)';
    panel.style.border = '1px solid rgba(231,223,211,0.9)';
    panel.style.background = 'rgba(255,255,255,0.78)';
    panel.style.backdropFilter = 'blur(var(--glass-blur))';
    panel.style.webkitBackdropFilter = 'blur(var(--glass-blur))';
    panel.style.boxShadow = 'var(--shadow-2)';
    panel.style.padding = '16px';
    panel.style.maxHeight = 'calc(100vh - 120px)';
    panel.style.overflow = 'auto';

    const headerRow = document.createElement('div');
    headerRow.style.display = 'flex';
    headerRow.style.justifyContent = 'space-between';
    headerRow.style.alignItems = 'center';
    headerRow.style.gap = '12px';
    headerRow.style.marginBottom = '12px';

    const title = document.createElement('div');
    title.style.fontWeight = '1000';
    title.style.fontFamily = 'var(--font-display)';
    title.textContent = 'More';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Close menu');
    closeBtn.style.minHeight = '40px';
    closeBtn.style.padding = '0 14px';
    closeBtn.style.borderRadius = '999px';
    closeBtn.style.border = '1px solid var(--border)';
    closeBtn.style.background = 'var(--surface)';
    closeBtn.style.color = 'var(--text)';
    closeBtn.style.fontWeight = '900';
    closeBtn.textContent = 'Close';

    headerRow.appendChild(title);
    headerRow.appendChild(closeBtn);

    const content = document.createElement('div');
    content.setAttribute('data-more-menu-content', '');
    content.style.display = 'grid';
    content.style.gap = '10px';

    panel.appendChild(headerRow);
    panel.appendChild(content);
    root.appendChild(panel);
    document.body.appendChild(root);

    closeBtn.addEventListener('click', () => hideMoreMenu());

    root.addEventListener('click', (e) => {
      const panelEl = root.querySelector('[data-more-menu-panel]');
      if (panelEl && !panelEl.contains(e.target)) hideMoreMenu();
    });

    return root;
  }

  function getSectionForPage(page) {
    // Keep it simple: secondary pages map to their nearest section.
    // These are used to ensure there is always a path back.
    if (['home', 'categories', 'search', 'product-list', 'product-details', 'product', 'product-gallery'].includes(page)) return 'shop';
    if (['wishlist', 'cart', 'checkout', 'shipping-address', 'payment', 'order-summary', 'order-success', 'order-tracking', 'order-history', 'order-details'].includes(page)) return 'account';
    if (['profile', 'settings', 'notifications', 'offers', 'coupons'].includes(page)) return 'account';
    if (['about', 'faq', 'privacy', 'terms', 'contact-us', 'size-guide'].includes(page)) return 'support';
    return 'support';
  }

  function getMoreItemsForSection(section) {
    // IMPORTANT: these are secondary navigation items.
    // Primary header stays minimal, while “More” brings everything else in ≤ 2 clicks.
    if (section === 'shop') {
      return [
        { label: 'Shop: New Arrivals', href: 'product-list.html?tab=new' },
        { label: 'Shop: Best Sellers', href: 'product-list.html?tab=best' },
        { label: 'Shop: Sale', href: 'product-list.html?tab=sale' },
        { label: 'Shop: Trending', href: 'product-list.html?tab=trending' },
        { label: 'Shop: Featured', href: 'product-list.html?tab=featured' },
        { label: 'Go to Categories', href: 'categories.html' },
      ];
    }

    if (section === 'account') {
      return [
        { label: 'Profile', href: 'profile.html' },
        { label: 'Settings', href: 'settings.html' },
        { label: 'Notifications', href: 'notifications.html' },
        { label: 'Wishlist', href: 'wishlist.html' },
        { label: 'Cart', href: 'cart.html' },
        { label: 'Checkout', href: 'checkout.html' },
        { label: 'Order History', href: 'order-history.html' },
        { label: 'Order Tracking', href: 'order-tracking.html' },
        { label: 'Offers', href: 'offers.html' },
        { label: 'Coupons', href: 'coupons.html' },
      ];
    }

    return [
      { label: 'Contact Us', href: 'contact-us.html' },
      { label: 'FAQ', href: 'faq.html' },
      { label: 'Shipping Address', href: 'shipping-address.html' },
      { label: 'Payment', href: 'payment.html' },
      { label: 'Size Guide', href: 'size-guide.html' },
      { label: 'Privacy Policy', href: 'privacy-policy.html' },
      { label: 'Terms & Conditions', href: 'terms-conditions.html' },
      { label: 'About', href: 'about.html' },
    ];
  }

  function parseBodyPage() {
    const b = document.body;
    if (!b) return 'home';
    const page = b.getAttribute('data-page') || 'home';
    return page;
  }

  function showMoreMenu() {
    const root = ensureMoreMenuRoot();
    const content = root.querySelector('[data-more-menu-content]');
    if (!content) return;

    const page = parseBodyPage();
    const section = getSectionForPage(page);
    const items = getMoreItemsForSection(section);

    content.innerHTML = '';

    // Back safety: always include a “Home” and “Primary section” link.
    const safety = [
      { label: 'Home', href: 'home.html' },
    ];

    const backToPrimary = section === 'shop'
      ? [{ label: 'Shop: Categories', href: 'categories.html' }]
      : [{ label: 'Account: Profile', href: 'profile.html' }];

    const all = [...safety, ...backToPrimary, ...items];

    all.forEach((item) => {
      const a = document.createElement('a');
      a.href = item.href;
      a.textContent = item.label;
      a.style.display = 'block';
      a.style.padding = '12px 14px';
      a.style.borderRadius = '999px';
      a.style.border = '1px solid var(--border)';
      a.style.background = 'rgba(255,255,255,0.65)';
      a.style.fontWeight = '900';
      a.style.color = 'var(--text)';
      a.style.marginBottom = '8px';

      content.appendChild(a);
    });

    root.style.display = 'block';
    root.style.pointerEvents = 'auto';

    // Focus first link
    const first = content.querySelector('a');
    first?.focus?.();

    document.body.style.overflow = 'hidden';

    // Close with Escape
    const onKey = (e) => {
      if (e.key === 'Escape') {
        window.removeEventListener('keydown', onKey);
        hideMoreMenu();
      }
    };
    window.addEventListener('keydown', onKey);
  }

  function hideMoreMenu() {
    const root = document.getElementById(MENU_ID);
    if (!root) return;
    root.style.display = 'none';
    root.style.pointerEvents = 'none';
    document.body.style.overflow = '';
  }

  function initMoreMenuButtons() {
    // Find buttons that opt-in.
    const btns = document.querySelectorAll('[data-more-menu-trigger]');
    btns.forEach((btn) => {
      if (btn.dataset.moreMenuInit === '1') return;
      btn.dataset.moreMenuInit = '1';
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        showMoreMenu();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', initMoreMenuButtons);

})();

