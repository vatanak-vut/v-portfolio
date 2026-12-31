# Vatanak Vut | Backend Developer Portfolio

Personal portfolio of Vatanak Vut, a Computer Science and Engineering student at the Royal University of Phnom Penh focused on Java backend development.

**Live site:** https://vatanak-backend.vercel.app/

![Portfolio homepage with the heading Vatanak Vut, Backend Developer](docs/images/homepage.png)

## Highlights

- Project pages built from validated data records: an invalid published record fails the build
- A static HTML file, metadata, and sitemap entry for each route, with real 404 responses
- Strict Content Security Policy, self-hosted font, and no third-party scripts
- Responsive layouts with keyboard, text-resize, reduced-motion, and forced-colors support, checked in browser tests

## Stack

- React 19 and JavaScript (JSX)
- Vite 8
- Plain CSS with design tokens
- Node's built-in test runner and Playwright (Microsoft Edge)
- Vercel hosting

## Run locally

Requires Node 24.

```sh
npm ci
npm run dev
```

The development server runs at http://localhost:3000.

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check the code with ESLint |
| `npm test` | Run all tests (browser tests need Microsoft Edge) |
| `npm run build` | Create the production build in `dist/` |
| `npm run preview` | Serve the production build locally |

## Project structure

- `src/data/`: page copy, contact links, and project records
- `src/components/` and `src/pages/`: interface components and pages
- `scripts/static-route-shells.js`: writes an HTML file per route, page metadata, `sitemap.xml`, and `robots.txt` at build time
- `tests/`: content, component, deployment, and browser tests

A project appears on the site only when its record in `src/data/projectsContent.js` has both `approved` and `published` set to `true`. Invalid published records fail the build.

## Credits

The visual style is inspired by the [REPLAY Masters](https://www.replaymasters.eu/) website. The code, copy, and illustrations here were made for this portfolio, and no REPLAY assets are included. Built with AI-assisted development using Claude Code and OpenAI Codex.

## License

See [LICENSE](LICENSE). The Anton font in `src/assets/fonts/` is licensed separately under the [SIL Open Font License](src/assets/fonts/anton-OFL.txt).
