# [Company Name]

A static, text-only storefront placeholder for prebuilt PC listings. All company details, listing names, descriptions, prices, and contact details are intentionally bracketed placeholders.

## Local preview

Run a local static server from this directory:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Student Developer Pack integrations

The [GitHub Student Developer Pack](https://education.github.com/pack) currently lists GitHub Pages and Pageclip, which fit this static storefront.

- **GitHub Pages:** publish this repository from `main` using the root directory as the source. No build step or framework is required.
- **Pageclip:** create a Pageclip site and form, then replace `https://send.pageclip.co/YOUR_KEY/YOUR_FORM_NAME` in `index.html` with the HTTPS endpoint provided by Pageclip. Until then, the form remains in demo mode and does not send data.
- **Namecheap:** the pack also lists domain offers if you want to connect a custom domain later. No domain is configured here.

Offer eligibility and terms are controlled by each provider.

## Customization

- Replace every bracketed placeholder with your own content.
- Edit the neutral theme variables and the single accent color in `styles.css`.
- The interface uses Inter, text-only listings, a light/dark toggle, and no image assets or gradients.
- The inquiry form uses placeholders instead of visible form labels.
