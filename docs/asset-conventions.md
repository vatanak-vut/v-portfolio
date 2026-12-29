# Assets

Bundled assets live in `src/assets/`, where Vite adds a content hash to each file name. `public/` holds only files that need a fixed URL, such as the favicon, social card, and resume PDF.

| Asset | Source |
| --- | --- |
| `src/assets/illustrations/booking-*.svg` | Hero cards drawn for this portfolio from the code of [room-booking-api](https://github.com/vatanak-vut/room-booking-api) |
| Other `src/assets/illustrations/*.svg` | Original decorative diagrams that do not document a real system |
| `src/assets/textures/paper-grain.svg` | Original background texture |
| `src/assets/projects/room-booking-api/*.png` | Screenshots from the [room-booking-api](https://github.com/vatanak-vut/room-booking-api) repository, with made-up names and bookings |
| `src/assets/projects/room-booking-api/architecture.svg` | Diagram drawn for this portfolio |
| `src/assets/fonts/anton-latin-400.woff2` | Anton, Latin subset, from Fontsource (SIL Open Font License 1.1, see `anton-OFL.txt`) |

Name new files in lowercase kebab-case and put project images in `src/assets/projects/<slug>/`. Give informative images alt text, and record the source of anything not made for this site.
