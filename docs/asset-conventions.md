# Asset organization

Keep imported, portfolio-owned assets under `src/assets/` so Vite can fingerprint and bundle them. Use `public/` only for stable URL-addressed files such as the favicon. Do not copy reference-site assets into the portfolio.

Current original SVG assets:

- `src/assets/illustrations/backend-architecture.svg` — geometric schematic used in the hero and technology placeholder cards.
- `src/assets/illustrations/api-layers.svg` — layered endpoint schematic used in the hero and technology placeholder cards.
- `src/assets/illustrations/data-modules.svg` — modular data schematic used in the hero and technology placeholder cards.
- `src/assets/textures/paper-grain.svg` — repeating paper-like CSS texture used by `.paper-surface`.

These are original decorative/illustrative assets created for the portfolio layout. They are not project screenshots and do not represent verified owner projects or capabilities. Treat them as design assets pending visual review, not as final project content.

For future additions, use lowercase kebab-case descriptive names, such as `src/assets/projects/<approved-project-slug>/dashboard-overview.webp`. Avoid generic names, duplicate copies, or filenames that imply unverified project facts. Include meaningful alt text for informative images and empty alt text for decorative images. Record licensing/source details when applicable.

Fonts: `src/assets/fonts/anton-latin-400.woff2` is the Latin subset of Anton, distributed by Fontsource under the SIL Open Font License 1.1 (`anton-OFL.txt`).

Project assets: `src/assets/projects/room-booking-api/` holds three screenshots copied from the owner's public `room-booking-api` repository (made-up names and bookings) and `architecture.svg`, drawn for this portfolio.
