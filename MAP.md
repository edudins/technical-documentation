# Where to change what

| Change | File |
|---|---|
| Text copied from php.net (never edit by hand) | `tools/fetch-docs.js`, then `npm run fetch` |
| Usage figures, closing line | `content/usage.md`, `content/reference.md` |
| Order of sections, a new section | `js/main.js` (`SECTIONS`) |
| Graph data | ```` ```chart-bars ```` / ```` ```chart-support ```` blocks in `content/usage.md`; support dates come from `npm run fetch` |
| Graph drawing | `js/charts.js` |
| Editor, Run button, output window | `js/playground.js`, `js/runner.js` |
| Sandbox the PHP runs in (frame, worker, network block) | `sandbox.html` |
| Playground examples | `js/examples.js` |
| PHP runtime (copied from php.net) | `vendor/php-wasm/` |
| Search (Ctrl+K) | `js/search.js`, the dialog in `index.html` |
| Markdown features | `js/markdown.js` |
| Code colours | `js/highlight.js`, `tok-` rules in `style.css` |
| Back button, page shell | `index.html` |
| "About this project", the last section | `content/about.md` |
| Which language the back button returns to | `js/back.js` |
| Looks | `style.css` |
| Tests | `tests/page.test.js` |
