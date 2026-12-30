const body = document.body;
const menuButton = document.querySelector('.menu-button');
if (menuButton) {
  menuButton.addEventListener('click', () => {
    const open = body.classList.toggle('menu-open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.textContent = open ? 'Close' : 'Menu';
  });
  document.querySelectorAll('.mobile-nav a').forEach((link) => link.addEventListener('click', () => {
    body.classList.remove('menu-open'); menuButton.setAttribute('aria-expanded', 'false'); menuButton.textContent = 'Menu';
  }));
}

const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
  }), { threshold: 0.12 });
  revealItems.forEach((item) => observer.observe(item));
} else revealItems.forEach((item) => item.classList.add('is-visible'));

const filters = document.querySelectorAll('[data-filter]');
const products = document.querySelectorAll('[data-category]');
filters.forEach((filter) => filter.addEventListener('click', () => {
  const value = filter.dataset.filter;
  filters.forEach((item) => { item.classList.toggle('active', item === filter); item.setAttribute('aria-selected', String(item === filter)); });
  products.forEach((product) => product.classList.toggle('is-hidden', value !== 'all' && product.dataset.category !== value));
}));

let cartCount = 0;
document.querySelectorAll('[data-add]').forEach((button) => button.addEventListener('click', (event) => {
  event.preventDefault(); event.stopPropagation(); cartCount += 1;
  document.querySelectorAll('[data-cart-count]').forEach((count) => count.textContent = cartCount);
  const original = button.textContent; button.textContent = 'Added ✓'; button.classList.add('added');
  setTimeout(() => { button.textContent = original; button.classList.remove('added'); }, 1400);
}));

const newsletter = document.querySelector('[data-newsletter]');
if (newsletter) newsletter.addEventListener('submit', (event) => { event.preventDefault(); newsletter.querySelector('.form-note').textContent = 'You’re on the list — welcome to IndiWood.'; newsletter.reset(); });

const contactForm = document.querySelector('[data-contact-form]');
if (contactForm) contactForm.addEventListener('submit', (event) => {
  event.preventDefault(); const data = new FormData(contactForm);
  const subject = encodeURIComponent(`IndiWood enquiry — ${data.get('enquiry') || 'General'}`);
  const message = encodeURIComponent(`Hi IndiWood,\n\nName: ${data.get('name')}\nEmail: ${data.get('email')}\nEnquiry: ${data.get('enquiry')}\n\n${data.get('message')}`);
  contactForm.querySelector('.form-note').textContent = 'Opening your email app… If nothing happens, write to hello@indiwood.in directly.';
  window.location.href = `mailto:hello@indiwood.in?subject=${subject}&body=${message}`;
});
