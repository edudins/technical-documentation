# technical-documentation

Live at https://www.dudins.lv/technical-documentation/.

A PHP documentation page in plain HTML, CSS and JavaScript, with no libraries and no build step.
The PHP examples run in the browser on the WebAssembly build in `vendor/php-wasm/`.
The text is Markdown, copied word for word from php.net by `npm run fetch`; the page reads it in the
browser and draws the graphs from it.

- Run: `npm start`, then open http://localhost:8137 (opening `index.html` from disk does not work).
- Test: `npm test`.

An exam application (freeCodeCamp, 2020) upgraded with the help of generative AI: see "About this project" at the end of the page.

Text from the PHP manual is © the PHP Documentation Group,
[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
