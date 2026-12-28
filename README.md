# Quantix

Static Persian portfolio with light/dark themes, local Vazirmatn, responsive navigation, site search and a mobile-friendly About page for games.

## Game integration
- Human-facing page: https://mehdisae.github.io/quantix/games/about.html
- Public JSON: https://mehdisae.github.io/quantix/games/about.json
- Optional per-game slug: `games/about.html?game=your-game-id`
- Edit `games/about.json` to update the About information. Increment `content_version` and update `updated_at` for content changes. Keep `schema_version` stable unless the format changes.
- To add a game, append an object such as `{"id":"your-game-id","name":"Your game","about":{"fa":"...","en":"..."},"version":"1.0.0"}` to the games array.
- A game can open the About page in a browser or WebView, or request the JSON via HTTP and render it natively. On-network refresh is recommended with a cache-busting query string; keep a local fallback if offline.
- All JSON is public. Never include tokens, credentials or private data.
- Contact links and submission remain disabled until configured.
