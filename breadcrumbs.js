(() => {
  const ROOT_ID = 'lume-breadcrumbs-root';

  function getPageKey() {
    return document.body?.getAttribute('data-page') || 'home';
  }

  function getProductTitleFallback() {
    const h = document.querySelector('h1');
    return h ? h.textContent.trim() : 'Product';
  }

  function getOrderTitleFallback() {
    const h = document.querySelector('h1');
    return h ? h.textContent.trim() : 'Order';
  }

  function buildCrumbs(page) {
    // Minimal, stable mapping to ensure “no dead ends”.
    // Home (and Categories) keep no breadcrumbs.
    if (page === 'home' || page === 'categories') return null;

    const crumbs = [{ label: 'Home', href: 'home.html' }];

    // Shop-ish
    if (page === 'product-list') crumbs.push({ label: 'Shop', href: 'home.html' });
    else if (page === 'search' || page === 'search-results') crumbs.push({ label: 'Search', href: 'search.html' });
    else if (page === 'product' || page === 'product-details') crumbs.push({ label: 'Shop', href: 'home.html' });

    // Account / Orders
    if (page === 'wishlist') crumbs.push({ label: 'Wishlist', href: 'wishlist.html' });
    else if (page === 'cart') crumbs.push({ label: 'Cart', href: 'cart.html' });
    else if (page === 'checkout') crumbs.push({ label: 'Checkout', href: 'checkout.html' });
    else if (page === 'shipping-address') crumbs.push({ label: 'Checkout', href: 'checkout.html' }, { label: 'Shipping', href: 'shipping-address.html' });
    else if (page === 'payment') crumbs.push({ label: 'Checkout', href: 'checkout.html' }, { label: 'Payment', href: 'payment.html' });
    else if (page === 'order-summary') crumbs.push({ label: 'Checkout', href: 'checkout.html' }, { label: 'Order Summary', href: 'order-summary.html' });
    else if (page === 'order-success') crumbs.push({ label: 'Checkout', href: 'checkout.html' }, { label: 'Success', href: 'order-success.html' });
    else if (page === 'order-tracking') crumbs.push({ label: 'Orders', href: 'order-history.html' }, { label: 'Tracking', href: 'order-tracking.html' });
    else if (page === 'order-history') crumbs.push({ label: 'Orders', href: 'order-history.html' });
    else if (page === 'order-details') crumbs.push({ label: 'Orders', href: 'order-history.html' }, { label: getOrderTitleFallback(), href: 'order-details.html' });
    else if (page === 'profile') crumbs.push({ label: 'Profile', href: 'profile.html' });
    else if (page === 'settings') crumbs.push({ label: 'Profile', href: 'profile.html' }, { label: 'Settings', href: 'settings.html' });
    else if (page === 'notifications') crumbs.push({ label: 'Profile', href: 'profile.html' }, { label: 'Notifications', href: 'notifications.html' });
    else if (page === 'offers') crumbs.push({ label: 'Profile', href: 'profile.html' }, { label: 'Offers', href: 'offers.html' });
    else if (page === 'coupons') crumbs.push({ label: 'Profile', href: 'profile.html' }, { label: 'Coupons', href: 'coupons.html' });

    // Support / Legal
    else if (page === 'about') crumbs.push({ label: 'Support', href: 'faq.html' }, { label: 'About', href: 'about.html' });
    else if (page === 'faq') crumbs.push({ label: 'Support', href: 'faq.html' }, { label: 'FAQ', href: 'faq.html' });
    else if (page === 'privacy-policy') crumbs.push({ label: 'Legal', href: 'privacy-policy.html' }, { label: 'Privacy Policy', href: 'privacy-policy.html' });
    else if (page === 'terms-conditions') crumbs.push({ label: 'Legal', href: 'terms-conditions.html' }, { label: 'Terms & Conditions', href: 'terms-conditions.html' });
    else if (page === 'contact-us') crumbs.push({ label: 'Support', href: 'faq.html' }, { label: 'Contact Us', href: 'contact-us.html' });
    else if (page === 'size-guide') crumbs.push({ label: 'Support', href: 'faq.html' }, { label: 'Size Guide', href: 'size-guide.html' });

    // Product pages rendered by index.js use data-page="product-details".
    if (page === 'product-details' || page === 'product') {
      const label = getProductTitleFallback();
      crumbs.push({ label, href: page === 'product' ? `product.html?id=` : 'product-details.html' });
    }

    // Empty states
    if (page === 'empty-cart') crumbs.push({ label: 'Cart', href: 'cart.html' });
    if (page === 'empty-wishlist') crumbs.push({ label: 'Wishlist', href: 'wishlist.html' });

    // Ensure last crumb is current page without link
    const last = crumbs[crumbs.length - 1];
    crumbs[crumbs.length - 1] = { label: last.label };

    return crumbs;
  }

  function injectBreadcrumbs() {
    const page = getPageKey();
    const crumbs = buildCrumbs(page);
    if (!crumbs) return;

    // Create root (always top of main content if possible)
    let root = document.getElementById(ROOT_ID);
    if (!root) {
      root = document.createElement('nav');
      root.id = ROOT_ID;
      root.setAttribute('aria-label', 'Breadcrumb');
      root.style.marginBottom = '16px';

      const main = document.getElementById('page-content');
      if (main && main.firstChild) {
        main.insertBefore(root, main.firstChild);
      } else if (main) {
        main.appendChild(root);
      } else {
        document.body.prepend(root);
      }
    }

    root.innerHTML = '';

    const ol = document.createElement('ol');
    ol.style.listStyle = 'none';
    ol.style.margin = '0';
    ol.style.padding = '0';
    ol.style.display = 'flex';
    ol.style.flexWrap = 'wrap';
    ol.style.gap = '8px';

    crumbs.forEach((c, idx) => {
      const li = document.createElement('li');

      if (c.href && idx < crumbs.length - 1) {
        const a = document.createElement('a');
        a.href = c.href;
        a.textContent = c.label;
        a.style.color = 'var(--muted)';
        a.style.fontWeight = '800';
        a.style.textDecoration = 'underline';
        a.style.textDecorationColor = 'rgba(180,138,59,0.35)';
        li.appendChild(a);
      } else {
        li.textContent = c.label;
        li.style.color = 'var(--text)';
        li.style.fontWeight = '1000';
      }

      root.appendChild(ol);
      ol.appendChild(li);

      if (idx < crumbs.length - 1) {
        const sep = document.createElement('span');
        sep.textContent = '›';
        sep.setAttribute('aria-hidden', 'true');
        sep.style.color = 'var(--muted)';
        sep.style.marginInline = '6px';
        // Insert separator after li
        ol.appendChild(sep);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', injectBreadcrumbs);
})();

