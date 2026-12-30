# Course registration delivery (Cloudflare Worker)

The GitHub Pages form is at https://qumix.ir/courses.html. It stays disabled until the dedicated Cloudflare Worker answers the configured API endpoint with a ready configuration.

1. Create a separate Worker using the source in `course-worker.js`. Keep the existing site and DNS unchanged. If the main site is DNS-only, use the Worker URL or an independently approved custom API subdomain, and set `endpoint` in `assets/course-registration.js`. The Worker allows only the QUMIX website origin for submissions and preflight. Its supported endpoints are `https://qumix.ir/api/course-registration`, `https://register-api.qumix.ir/api/course-registration` and `https://qumix-course-registration.mehdisaeidiyar.workers.dev/api/course-registration`. The first requires a proxied main-domain record, so don't enable it simply for the form.
2. Create a Cloudflare Turnstile widget restricted to `qumix.ir`, and set its public site key in the Worker variable `TURNSTILE_SITE_KEY`. Set its secret in the Worker **Secret** named `TURNSTILE_SECRET_KEY`.
3. Use the dedicated registration bot. Start a private conversation with it and obtain the intended management chat ID through Telegram's official API or existing verified bot configuration. Store the bot token in the Worker **Secret** named `TELEGRAM_BOT_TOKEN` and the verified target chat ID as `TELEGRAM_CHAT_ID` (Secret recommended). Do not put values in GitHub, HTML, JavaScript assets, query strings, or messages.
4. Deploy and check that a GET to the exact route returns only `ready` and the public widget site key. Disable any Worker request-body logging. Never log credentials or submitted payloads.
5. Submit a fictional test application through the actual form, verify that the Telegram recipient receives it and the form returns the same reference, then delete the test message. The server validates the request, Cloudflare security token, and Telegram response, without saving submissions to GitHub.

Local checks: `npm test` and `node course-worker.test.mjs`. The tests mock all external calls and never contact Telegram. Keep all credentials in the Cloudflare dashboard.
