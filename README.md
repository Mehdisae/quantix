# QUMIX • v3

A bilingual, responsive static site for GitHub Pages. No server, database, or package dependencies are required for hosting. The source uses TypeScript for component-based static page generation and browser interaction; the generated HTML, CSS and JavaScript are already included in this repository.

## Development

Node.js 22.13+ is required for building. Run `npm run build` then `npm test`. Serve this directory as static files. `build.mts` is the page generator and shared component system; `runtime.ts` powers themes, translations, responsive navigation, keyboard search and project search; `quantix-v3.css` contains all design tokens and layouts. Build outputs keep the original paths. The build uses Node's built-in type stripping (not a full TypeScript type-checker), so it has no dependency install step.

The original game hub retains its independent animated design and is maintained in `games/about.html`, `games/about.js`, `games/about.json`. Fonts are self-hosted: Vazirmatn and Space Grotesk, both with SIL OFL license notices.

## Publishing and migration

GitHub Pages can continue publishing from the `main` branch root: commit generated pages and assets together. No GitHub Actions configuration change is needed. For a future Linux server copy the static site to a web server; if the public URL changes, update the `base` constant in `build.mts` and relevant public URLs in the shared JSON, then rebuild. Relative navigation is otherwise portable. Keep the stable game URLs and set up redirects as appropriate when migrating a domain.

## Game integration

- Human-facing page: https://mehdisae.github.io/quantix/games/about.html
- Public JSON: https://mehdisae.github.io/quantix/games/about.json
- Optional query `?game=ir.toopharzeh.game` (or another exact app id in JSON).
- Change `games/about.json` to update centralized information, bump `content_version`, and update `updated_at`. The game page fetches the JSON with a cache bust and has a bundled offline fallback. Run `npm run build` to update static website project listings and fallback markup as needed. The fallback itself is embedded in game About HTML and should be refreshed when editing the shared JSON.
- The JSON is public; never include secrets, passwords, API keys, or private data.
- The contact form remains inactive. Public business contact links are present.
