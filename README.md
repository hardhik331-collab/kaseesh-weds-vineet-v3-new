# Kaseesh & Vineet · 10 February 2027

A scroll-driven 3D wedding invitation: a walk from a dawn sky full of white doves, down to a marble Jain shikhar, through a pillared hall and a sunlit courtyard, ending at a lake at night lit by a thousand diyas.

Next.js (App Router, static export) · React Three Fiber · Three.js · Lenis · GSAP.

## Chapters

0. Opening: doves at dawn, names, date
1. The Shikhar (arrival)
2. The Ascent
3. The Threshold: trace the rangoli, brush the toran bells, the doors open
4. The Pillar Hall: cream paper invitation and the two family scrolls
5. Our Story: frames on a toran, gallery
6. The Muhurat: light five diyas, countdown, Google Calendar and `.ics`
7. The Celebrations: eight flip cards
8. The Venue: rotatable diorama and directions
9. The Feast: a Jain Rajasthani thali, served dish by dish
10. Your Reply: RSVP, hold the seal to send
11. Shower Your Blessings: akshat and kesar over the lake, float a diya
12. A Thousand Diyas: a wave of light, then the sign-off

## Run it

```bash
npm install
npm run dev        # http://localhost:3100
npm run build      # static site in ./out (basePath /kaseesh-weds-vineet-v3-new)
```

Set `NEXT_PUBLIC_BASE_PATH=""` when building for a root domain.

## Edit content

- Words, dates, events, menu: `src/content/wedding.ts`
- 3D model and video slots: `src/content/media.ts`
- Everything still to replace: [PLACEHOLDERS.md](PLACEHOLDERS.md)

## How it works

- Each chapter is a measured `<section data-chapter>`. Its bounds map the page scroll to one shared rail position (`src/lib/store.ts`, `railPosition`).
- One persistent canvas (`src/components/scene/World.tsx`) samples the camera path and daylight from that position (`scene/path.ts`).
- Scene groups mount shortly before the camera arrives and unmount after it leaves (`Stage` in `scene/util.tsx`). Render resolution adapts only after sustained frame-time changes.
- All headings, links, forms and buttons are ordinary HTML, so keyboard and screen readers work. `prefers-reduced-motion` turns off smooth scrolling and softens the motion.
- Audio is synthesised and starts only after a guest switches sound on.

## Deploy

Pushing to `main` runs `.github/workflows/pages.yml`, which builds the static export and publishes it to GitHub Pages. The site is marked `noindex` and `robots.txt` disallows crawling.
