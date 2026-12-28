# [Company Name]

A static, text-only storefront placeholder for prebuilt and second-hand PCs, with a custom PC request form. The shopping structure is inspired by mainstream PC retailers, with category navigation, search, filters, product cards, stock and price areas, and a demo cart. All company details, product names, categories, descriptions, specifications, prices, stock statuses, and contact details are intentionally bracketed placeholders.

## Local preview

Run a local static server from this directory:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Storefront behavior

- Search and category filters update the product grid.
- Add to cart updates the cart count and demo cart dialog.
- Pay with Stripe redirects to a configured Stripe Payment Link; until then, checkout remains in demo mode.
- The light/dark toggle saves the selected theme in the browser.

## Payments and accounts

- **Stripe:** create a Payment Link in the Stripe Dashboard and replace `stripePaymentLink` in `script.js`. The button redirects to Stripe-hosted checkout. Payment Links do not send the demo cart contents; cart-aware Checkout requires a backend.
- **Clerk:** create a Clerk application and replace `clerkPublishableKey` in `script.js` with its publishable key. The sign-in, sign-up, and sign-out controls then use Clerk.js.
- Never add Stripe secret keys or Clerk secret keys to this static site. They belong in a backend or secrets manager.

## Student Developer Pack integrations

The [GitHub Student Developer Pack](https://education.github.com/pack) currently lists GitHub Pages and Pageclip, which fit this static storefront.

- **GitHub Pages:** publish this repository from `main` using the root directory as the source. No build step or framework is required.
- **Pageclip:** create a Pageclip site and form, then replace `https://send.pageclip.co/YOUR_KEY/YOUR_FORM_NAME` in `index.html` with the HTTPS endpoint provided by Pageclip. Until then, the form remains in demo mode and does not send data.
- **Namecheap:** the pack also lists domain offers if you want to connect a custom domain later. No domain is configured here.

Offer eligibility and terms are controlled by each provider.

## Customization

- Replace every bracketed placeholder with your own content.
- Edit the neutral theme variables and the single indigo accent color in `styles.css`.
- The second-hand and custom-request sections use placeholder listing and request details.
- Product cards use an image placeholder, rating line, title and description, and price/cart layout; use internet-hosted images when adding photos.
- The interface uses IBM Plex Sans for body text and IBM Plex Serif for headings, text-only product cards, a light/dark toggle, and no image assets or gradients.
- The inquiry form uses placeholders instead of visible form labels.
- Replace the Stripe Payment Link and Clerk publishable key placeholders before launch.
