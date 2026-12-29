# Maison Élan

[Open the runway](https://rachit-sharma08.github.io/maison-elan/)

An interactive autumn/winter fashion collection. Scroll through six looks, drag the garnet dress to inspect its folds and try a checkout with no payments or customer data.

![The runway](preview.webp)

## Run locally

Use Node 24 and run `npm ci`, then `npm run dev -- --port 5179`. Open http://localhost:5179. In a second terminal, run `npm test` with Chrome installed. Run `npm run build` to type-check and bundle the site.

## How the experience works

- **Runway** — Scroll progress moves six photographic layers through a continuous depth effect. Arrow buttons, keyboard navigation and horizontal swipes select looks. Reduced motion switches to discrete steps.
- **Atelier** — Open `Garnet.blend` in Blender to inspect the dress. The procedural source is `atelier.py`. Run it in a fresh Blender background process to regenerate both the scene and `public/garnet.glb`. Three.js loads the mesh with environment lighting and renders on interaction.
- **Store** — React and TypeScript handle search, category filters, sizes, saved looks and bag quantities. Browser local storage keeps the bag and wishlist on this device. Prices and sizing are illustrative.

Runway stills and campaign photography were generated in Google Flow. The Blender dress is an original 3D interpretation of the garnet look. Typography uses Bodoni Moda and Manrope. Icons use Lucide.

