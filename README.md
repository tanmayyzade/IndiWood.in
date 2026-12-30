# IndiWood

IndiWood is an editorial furniture storefront for considered furniture and objects designed in India. The site is intentionally lightweight and deployable on GitHub Pages, while still providing a complete browse-to-order-request flow.

Live site: https://tanmayyzade.github.io/IndiWood.in/

## What is included

- Product catalogue with four real product records in `products.js`.
- Dedicated product pages at `product.html?id=sora`, `mori`, `mina`, and `kora`.
- Persistent shopping bag shared across pages using `localStorage`.
- Quantity controls, item removal, free delivery threshold, and order totals.
- Checkout form with browser validation, delivery details, payment preference, and order summary.
- Order confirmation page with a generated order-request ID and the selected items.
- Contact and newsletter interactions with clear status messages.
- Responsive editorial layout, reduced-motion-friendly reveal animations, keyboard-visible controls, and mobile navigation.

## Page flow

1. Browse the collection on `index.html`.
2. Open a dedicated product page and choose a quantity.
3. Review or edit the bag on `cart.html`.
4. Enter delivery details on `checkout.html`.
5. Receive an order-request confirmation on `order-confirmation.html`.

## Architecture

- `products.js` is the single source of truth for product content, pricing, imagery, and details.
- `app.js` owns cart state, product rendering, totals, checkout, confirmation rendering, filtering, and shared interactions.
- `style.css` contains the design tokens and responsive styles for the storefront and commerce pages.
- Cart state is stored under `indiwood-cart-v1` in browser `localStorage`.
- The most recent order request is stored under `indiwood-last-order` in browser `sessionStorage`.

## Payment and production boundary

GitHub Pages only serves static files, so this checkout records an order request locally and does not collect card details or pretend to process money. The studio can confirm stock, delivery, and a payment link manually.

For live payments, add a server or serverless function using Stripe Checkout, Razorpay, or another provider. Create payment sessions on the server, keep provider secrets out of browser JavaScript, and only redirect to the hosted payment page after the order has been validated.

## Run locally

From the repository root:

```bash
python3 -m http.server 4174
```

Then open `http://localhost:4174/`.

## Verification checklist

- `node --check app.js`
- Browse to each product URL and verify its content.
- Add items from a product page and the collection; refresh and confirm the bag persists.
- Increase, decrease, and remove quantities in the bag.
- Confirm free delivery at ₹25,000 and above.
- Complete checkout with test details and confirm the generated order request.
- Confirm the bag is cleared after checkout and the confirmation remains available for the session.
- Check the layout at desktop and narrow mobile widths.

