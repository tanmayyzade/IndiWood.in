const favicon = document.createElement('link');
favicon.rel = 'icon';
favicon.type = 'image/svg+xml';
favicon.href = 'favicon.svg';
document.head.appendChild(favicon);

const CART_KEY = 'indiwood-cart-v1';
const getProducts = () => window.INDIWOOD_PRODUCTS || {};
const money = (value) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
const readCart = () => { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { return []; } };
const writeCart = (cart) => { localStorage.setItem(CART_KEY, JSON.stringify(cart)); updateCartCount(); };
const cartQuantity = (cart = readCart()) => cart.reduce((total, line) => total + Number(line.qty || 0), 0);
const updateCartCount = () => document.querySelectorAll('[data-cart-count]').forEach((node) => { node.textContent = cartQuantity(); });
const addToCart = (id, qty = 1, button) => {
  const cart = readCart(); const line = cart.find((item) => item.id === id);
  if (line) line.qty += qty; else cart.push({ id, qty });
  writeCart(cart);
  if (button) { const original = button.innerHTML; button.innerHTML = 'Added to bag ✓'; button.classList.add('added'); setTimeout(() => { button.innerHTML = original; button.classList.remove('added'); }, 1400); }
};

const body = document.body;
const menuButton = document.querySelector('.menu-button');
if (menuButton) {
  menuButton.addEventListener('click', () => { const open = body.classList.toggle('menu-open'); menuButton.setAttribute('aria-expanded', String(open)); menuButton.textContent = open ? 'Close' : 'Menu'; });
  document.querySelectorAll('.mobile-nav a').forEach((link) => link.addEventListener('click', () => { body.classList.remove('menu-open'); menuButton.setAttribute('aria-expanded', 'false'); menuButton.textContent = 'Menu'; }));
}
document.querySelectorAll('.cart-button').forEach((button) => button.addEventListener('click', (event) => { if (button.tagName === 'BUTTON') { event.preventDefault(); location.href = 'cart.html'; } }));

const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) { const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); } }), { threshold: 0.12 }); revealItems.forEach((item) => observer.observe(item)); } else revealItems.forEach((item) => item.classList.add('is-visible'));

const filters = document.querySelectorAll('[data-filter]');
const productCards = document.querySelectorAll('[data-category]');
filters.forEach((filter) => filter.addEventListener('click', () => { const value = filter.dataset.filter; filters.forEach((item) => { item.classList.toggle('active', item === filter); item.setAttribute('aria-selected', String(item === filter)); }); productCards.forEach((product) => product.classList.toggle('is-hidden', value !== 'all' && product.dataset.category !== value)); }));

document.querySelectorAll('[data-product-id], [data-add]').forEach((button) => {
  const nameToId = { 'Sora Lounge Chair': 'sora', 'Mori Dining Table': 'mori', 'Mina Pendant': 'mina', 'Kora Vessel': 'kora' };
  const id = button.dataset.productId || nameToId[button.dataset.add];
  const link = button.closest('.product-image'); if (link && id) link.href = `product.html?id=${id}`;
  button.addEventListener('click', (event) => { event.preventDefault(); event.stopPropagation(); addToCart(id, 1, button); });
});

function shippingFor(subtotal) { return subtotal >= 25000 || subtotal === 0 ? 0 : 750; }
function totalsFor(cart) { const subtotal = cart.reduce((total, line) => total + (getProducts()[line.id]?.price || 0) * line.qty, 0); const shipping = shippingFor(subtotal); return { subtotal, shipping, total: subtotal + shipping }; }

function renderCartPage() {
  const container = document.querySelector('[data-cart-items]'); const summary = document.querySelector('[data-cart-summary]'); if (!container || !summary) return;
  const cart = readCart(); const products = getProducts();
  if (!cart.length) { container.innerHTML = '<div class="empty-state"><p class="eyebrow">Nothing here yet</p><h2>Your bag is waiting.</h2><p>Start with a piece that makes the room feel more like yours.</p><a class="button button-dark" href="index.html#shop">Explore the collection <span>↗</span></a></div>'; summary.innerHTML = '<p class="eyebrow">Summary</p><p class="summary-empty">Add a piece to see your order total.</p>'; return; }
  container.innerHTML = cart.map((line) => { const product = products[line.id]; if (!product) return ''; return `<article class="cart-line"><a class="cart-line-image" href="product.html?id=${product.id}"><img src="${product.image}" alt="${product.alt}"></a><div class="cart-line-info"><p class="eyebrow">${product.category}</p><h2><a href="product.html?id=${product.id}">${product.name}</a></h2><p>${product.material}</p></div><div class="cart-line-actions"><div class="cart-qty"><button type="button" aria-label="Decrease ${product.name} quantity" data-cart-action="decrease" data-cart-id="${product.id}">−</button><span>${line.qty}</span><button type="button" aria-label="Increase ${product.name} quantity" data-cart-action="increase" data-cart-id="${product.id}">+</button></div><strong>${money(product.price * line.qty)}</strong><button class="cart-remove" type="button" data-cart-action="remove" data-cart-id="${product.id}">Remove</button></div></article>`; }).join('');
  const totals = totalsFor(cart); summary.innerHTML = `<p class="eyebrow">Summary</p><div class="summary-row"><span>Subtotal</span><strong>${money(totals.subtotal)}</strong></div><div class="summary-row"><span>Delivery</span><strong>${totals.shipping ? money(totals.shipping) : 'Free'}</strong></div><div class="summary-total"><span>Total</span><strong>${money(totals.total)}</strong></div><p class="summary-note">Free delivery on orders over ₹25,000.</p><a class="button button-dark summary-button" href="checkout.html">Continue to checkout <span>↗</span></a>`;
}
document.addEventListener('click', (event) => { const control = event.target.closest('[data-cart-action]'); if (!control) return; const cart = readCart(); const line = cart.find((item) => item.id === control.dataset.cartId); if (!line) return; if (control.dataset.cartAction === 'increase') line.qty += 1; if (control.dataset.cartAction === 'decrease') line.qty -= 1; if (control.dataset.cartAction === 'remove' || line.qty < 1) cart.splice(cart.indexOf(line), 1); writeCart(cart); renderCartPage(); renderCheckoutSummary(); });

function renderProductPage() {
  const page = document.querySelector('[data-product-page]'); if (!page) return; const id = new URLSearchParams(location.search).get('id') || 'sora'; const product = getProducts()[id];
  if (!product) { page.innerHTML = '<div class="empty-state"><p class="eyebrow">404 / Product</p><h1>Piece not found.</h1><a class="button button-dark" href="index.html#shop">Back to the collection <span>↗</span></a></div>'; return; }
  page.querySelector('[data-product-image]').src = product.image; page.querySelector('[data-product-image]').alt = product.alt; page.querySelector('[data-product-category]').textContent = product.category; page.querySelector('[data-product-name]').textContent = product.name; page.querySelector('[data-product-material]').textContent = product.material; page.querySelector('[data-product-price]').textContent = money(product.price); page.querySelector('[data-product-description]').textContent = product.description; page.querySelector('[data-product-details]').innerHTML = product.details.map((detail) => `<span>${detail}</span>`).join('');
  const addButton = page.querySelector('[data-product-add]'); addButton.addEventListener('click', () => addToCart(product.id, Number(page.querySelector('[data-product-quantity]').value), addButton));
}

function renderCheckoutSummary() {
  const summary = document.querySelector('[data-checkout-summary]'); if (!summary) return; const cart = readCart();
  if (!cart.length) { summary.innerHTML = '<p class="eyebrow">Your bag</p><div class="empty-summary"><p>Your bag is empty.</p><a href="index.html#shop">Return to the collection →</a></div>'; const submit = document.querySelector('[data-checkout-form] button[type="submit"]'); if (submit) submit.disabled = true; return; }
  const totals = totalsFor(cart); summary.innerHTML = `<p class="eyebrow">Your order</p>${cart.map((line) => { const product = getProducts()[line.id]; return `<div class="checkout-item"><span>${product.name} × ${line.qty}</span><strong>${money(product.price * line.qty)}</strong></div>`; }).join('')}<div class="summary-row"><span>Subtotal</span><strong>${money(totals.subtotal)}</strong></div><div class="summary-row"><span>Delivery</span><strong>${totals.shipping ? money(totals.shipping) : 'Free'}</strong></div><div class="summary-total"><span>Total</span><strong>${money(totals.total)}</strong></div>`;
}

const checkoutForm = document.querySelector('[data-checkout-form]');
if (checkoutForm) checkoutForm.addEventListener('submit', (event) => { event.preventDefault(); if (!readCart().length) { checkoutForm.querySelector('.checkout-note').textContent = 'Your bag is empty. Return to the collection to add a piece.'; return; } const customer = Object.fromEntries(new FormData(checkoutForm).entries()); const cart = readCart(); const order = { id: `IW-${Date.now().toString(36).toUpperCase()}`, createdAt: new Date().toISOString(), customer, items: cart, totals: totalsFor(cart) }; sessionStorage.setItem('indiwood-last-order', JSON.stringify(order)); localStorage.removeItem(CART_KEY); location.href = 'order-confirmation.html'; });

function renderConfirmation() { const target = document.querySelector('[data-confirmation-card]'); if (!target) return; let order; try { order = JSON.parse(sessionStorage.getItem('indiwood-last-order')); } catch { order = null; } if (!order) { target.innerHTML = '<p>This order request has expired. <a href="index.html#shop">Start a new selection →</a></p>'; return; } target.innerHTML = `<div class="confirmation-meta"><span>Order request</span><strong>${order.id}</strong></div><div class="confirmation-meta"><span>Deliver to</span><strong>${order.customer.firstName} ${order.customer.lastName}<br>${order.customer.city} · ${order.customer.pin}</strong></div><div class="confirmation-items">${order.items.map((line) => { const product = getProducts()[line.id]; return `<div><span>${product.name} × ${line.qty}</span><strong>${money(product.price * line.qty)}</strong></div>`; }).join('')}</div><div class="summary-total"><span>Total</span><strong>${money(order.totals.total)}</strong></div><p class="confirmation-small">Preferred payment: ${order.customer.payment}. We’ll contact ${order.customer.email} to confirm the next step.</p>`; }

const newsletter = document.querySelector('[data-newsletter]');
if (newsletter) newsletter.addEventListener('submit', (event) => { event.preventDefault(); newsletter.querySelector('.form-note').textContent = 'You’re on the list — welcome to IndiWood.'; newsletter.reset(); });
const contactForm = document.querySelector('[data-contact-form]');
if (contactForm) contactForm.addEventListener('submit', (event) => { event.preventDefault(); const data = new FormData(contactForm); const subject = encodeURIComponent(`IndiWood enquiry — ${data.get('enquiry') || 'General'}`); const message = encodeURIComponent(`Hi IndiWood,\n\nName: ${data.get('name')}\nEmail: ${data.get('email')}\nEnquiry: ${data.get('enquiry')}\n\n${data.get('message')}`); contactForm.querySelector('.form-note').textContent = 'Opening your email app… If nothing happens, write to hello@indiwood.in directly.'; location.href = `mailto:hello@indiwood.in?subject=${subject}&body=${message}`; });

updateCartCount(); renderProductPage(); renderCartPage(); renderCheckoutSummary(); renderConfirmation();
