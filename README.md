# Maison Élan

[Open the runway](https://maison-elan-six.vercel.app/)

An interactive autumn/winter fashion collection. Scroll through 17 looks, browse complete outfits in The Salon and try a checkout with no payments or customer data.

![The runway](preview.webp)

## Record a walkthrough

Select **Play runway** at the top right. The 33-second tour moves through the collection, transitions to the marble salon and ends at the shop. Scroll, touch or press a key to take control. Select **Indian wear** to jump to the sari, anarkali, lehenga and salwar kameez. In The Salon, choose a vintage edit and use the arrows or scroll to change garments. Swipe to change looks or tap the centre model for product details.

![The atelier](atelier.webp)

## Deployment

Push to `main` to deploy through the connected GitHub repository to the personal Vercel project [maison-elan](https://vercel.com/rachitsharma9990888-4448/maison-elan). Use only that team for this project.

## Run locally

Use Node 24 and run `npm ci`, then `npm run dev -- --port 5179`. Open http://localhost:5179. In a second terminal, run `npm test` with Chrome installed. Run `npm run build` to type-check and bundle the site.

## How the experience works

- **Runway** — Scroll progress moves 17 photographic looks through a continuous depth effect. Arrow buttons, keyboard navigation and horizontal swipes select looks. Reduced motion switches to discrete steps.
- **The Salon** — Eleven isolated garment photos from Google Flow orbit a marble stage. Each transparent WebP follows a circular path as you scroll. The runway retains its model photography. The original Blender studies remain in the repository for reference. The live salon does not load the 3D models.
- **Store** — React and TypeScript handle search, category filters, sizes, saved looks and bag quantities. Browser local storage keeps the bag and wishlist on this device. Prices and sizing are illustrative.

Runway stills and campaign photography were generated in Google Flow. The Blender dress is an original 3D interpretation of the garnet look. Typography uses Bodoni Moda and Manrope. Icons use Lucide.
