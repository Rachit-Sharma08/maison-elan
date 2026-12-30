# Maison Élan

[Open the runway](https://maison-elan-theta.vercel.app/)

An interactive autumn/winter fashion collection. Scroll through 17 looks, drag the garnet dress to inspect its folds and try a checkout with no payments or customer data.

![The runway](preview.webp)

## Record a walkthrough

Select **Play runway** at the top right. The 33-second tour moves through the collection, transitions to the marble salon and ends at the shop. Scroll, touch or press a key to take control. Select **Indian wear** to jump to the sari, anarkali, lehenga and salwar kameez. In The Salon, choose a vintage edit and use the arrows or scroll to change garments. Drag to rotate and double tap to zoom.

![The atelier](atelier.webp)

## Run locally

Use Node 24 and run `npm ci`, then `npm run dev -- --port 5179`. Open http://localhost:5179. In a second terminal, run `npm test` with Chrome installed. Run `npm run build` to type-check and bundle the site.

## How the experience works

- **Runway** — Scroll progress moves 17 photographic looks through a continuous depth effect. Arrow buttons, keyboard navigation and horizontal swipes select looks. Reduced motion switches to discrete steps.
- **Atelier** — Open `Garnet.blend` in Blender to inspect the dress. Open `Midnight.blend` for the jacket built by `tailoring.py`. The dress source is `atelier.py`. Run it in a fresh Blender background process to regenerate both the scene and `public/garnet.glb`. Run `capsule.py` and `vintage.py` with Blender in background mode to rebuild the nine additional pieces. Three.js arranges eleven garments on an arc with a single silk ribbon following the marble rim. The animation runs locally and needs no cloud GPU.
- **Store** — React and TypeScript handle search, category filters, sizes, saved looks and bag quantities. Browser local storage keeps the bag and wishlist on this device. Prices and sizing are illustrative.

Runway stills and campaign photography were generated in Google Flow. The Blender dress is an original 3D interpretation of the garnet look. Typography uses Bodoni Moda and Manrope. Icons use Lucide.
