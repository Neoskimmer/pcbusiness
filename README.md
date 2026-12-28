# [Company Name]

A placeholder storefront for prebuilt and second-hand PCs, with custom PC requests, services, contact forms, a demo cart, Clerk accounts, and an administrator PC management page. Company details, product names, categories, descriptions, prices, and contact details remain bracketed placeholders.

## Pages

- `index.html`: home and store navigation
- `prebuilt.html`: prebuilt PC storefront
- `second-hand.html`: second-hand PC storefront
- `custom-request.html`: custom PC request form
- `services.html`: services and support information
- `contact.html`: contact form
- `admin.html`: administrator PC management

The static site can be previewed from this directory:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`. GitHub Pages is already configured for the repository at [neoskimmer.github.io/pcbusiness](https://neoskimmer.github.io/pcbusiness/).

## Storefront behavior

- Search and category filters update the product grid.
- Add to cart updates the cart count and demo cart dialog, including cards loaded from the API.
- Pay with Stripe redirects to a configured Stripe Payment Link; until then, checkout remains in demo mode.
- The light/dark toggle saves the selected theme in the browser.
- The storefront uses IBM Plex Sans for body text and IBM Plex Serif for headings, with the indigo accent color and no gradients.
- Product cards use an image placeholder or an internet-hosted HTTPS image, a rating line, title and description, and price/cart layout.

## Payments and accounts

- **Stripe:** create a Payment Link in the Stripe Dashboard and replace `stripePaymentLink` in `script.js`. Payment Links do not send the demo cart contents; cart-aware Checkout requires a backend.
- **Clerk:** create a Clerk application and replace `clerkPublishableKey` in `shared.js` with its publishable key. The sign-in, sign-up, and sign-out controls then use Clerk.js.
- Never add Stripe secret keys or Clerk secret keys to the static site. They belong in backend environment variables or a secrets manager.

## Administrator API

This branch includes an Express and MongoDB API scaffold in `server.js`. **The backend has not been deployed or live-tested with real MongoDB and Clerk credentials.** GitHub Pages can serve the static pages, but the admin page needs a separately hosted API.

The API defaults to `127.0.0.1:8787` and provides:

- `GET /api/health`
- `GET /api/pcs`
- `GET /api/pcs?category=prebuilt`
- `GET /api/pcs?category=second-hand`
- `POST /api/pcs` (administrator only)
- `DELETE /api/pcs/:id` (administrator only)

To run it locally:

1. Use Node.js 20.9 or newer and a MongoDB database.
2. Copy `.env.example` to `.env` and fill in the MongoDB URI and Clerk credentials.
3. Set `ALLOWED_ORIGINS` to the exact storefront origins, such as `http://localhost:8000` for local preview and `https://neoskimmer.github.io` for GitHub Pages.
4. Install dependencies and start the API:

   ```sh
   npm install
   npm start
   ```

5. Set `window.API_BASE_URL` in `config.js` to the API's `/api` URL. A public GitHub Pages storefront must use an HTTPS API URL to avoid mixed-content blocking.

The admin page checks the Clerk user's `publicMetadata` for this value, and the API independently verifies it before allowing writes:

```json
{ "role": "admin" }
```

Hiding the admin page in the browser is not the security control; the backend role check is required.

When the API is reachable, the prebuilt and second-hand pages replace their static placeholder cards with database listings. If the API is unavailable, the placeholder cards remain visible.

## Student Developer Pack integrations

The [GitHub Student Developer Pack](https://education.github.com/pack) currently lists GitHub Pages and Pageclip, which fit this storefront.

- **GitHub Pages:** publish this repository from `main` using the root directory as the source. No build step or framework is required for the static pages.
- **Pageclip:** create a Pageclip site and form, then replace `https://send.pageclip.co/YOUR_KEY/YOUR_FORM_NAME` in `contact.html` and `custom-request.html` with the HTTPS endpoint provided by Pageclip. Until then, the forms remain in demo mode and do not send data.
- **Namecheap:** the pack also lists domain offers if you want to connect a custom domain later. No domain is configured here.

Offer eligibility and terms are controlled by each provider.

## Customization and checks

- Replace every bracketed placeholder with your own content.
- Edit the neutral theme variables and the single indigo accent color in `styles.css`.
- Use internet-hosted images when adding photos; do not add generated graphics.
- The inquiry forms use placeholders and `aria-label` attributes instead of visible form labels.
- Run the JavaScript syntax checks with `npm run check`.
