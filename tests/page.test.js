import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { render, inline, slug } from '../js/markdown.js';
import { highlightPhp } from '../js/highlight.js';
import { renderChart, supportStatus } from '../js/charts.js';
import { projectsPath } from '../js/back.js';
import { indexSection, search, snippet } from '../js/search.js';
import { EXAMPLES, examplesFor } from '../js/examples.js';

const content = new URL('../content/', import.meta.url);

test('text from a content file cannot inject HTML', () => {
    assert.equal(inline('<img onerror=x>'), '&lt;img onerror=x&gt;');
    assert.equal(inline('[a](javascript:alert)'), '[a](javascript:alert)');
    assert.match(inline('`<?php`'), />&lt;\?php</);
});

test('blocks become elements', () => {
    assert.equal(slug('What is PHP?'), 'what-is-php');
    assert.equal(render('## A b\n\n- one\n  more\n- two'), '<h2 id="a-b">A b</h2>\n<ul><li>one more</li><li>two</li></ul>');
    assert.match(render('> **Note.** text'), /<aside class="note"><p><strong>Note\.<\/strong> text/);
    assert.match(render('| A |\n|---|\n| 1 |'), /<th>A<\/th>.*<td>1<\/td>/);
    assert.equal(render('#not a heading'), '<p>#not a heading</p>');
});

test('highlighting keeps the code unchanged', () => {
    const code = '<?php echo "<p>$a</p>"; // done';
    const text = highlightPhp(code).replace(/<[^>]+>/g, '')
        .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    assert.equal(text, code);
});

test('support status follows the date', () => {
    const row = ['8.2', '2022-12-08', '2024-12-31', '2026-12-31'];
    const on = (iso) => supportStatus(row, Date.parse(`${iso}T12:00:00Z`));
    assert.equal(on('2024-12-31'), 'Active support');
    assert.equal(on('2026-12-31'), 'Security fixes only');
    assert.equal(on('2027-01-01'), 'End of life');
});

test('every content file renders, starting with a unique heading', () => {
    const main = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
    const ids = readdirSync(content).map((file) => {
        assert.ok(main.includes(`'${file.replace('.md', '')}'`), `${file} is not listed in main.js`);
        const html = render(readFileSync(new URL(file, content), 'utf8'), renderChart);
        return html.match(/^<h2 id="([^"]+)"/)[1];
    });
    assert.equal(new Set(ids).size, ids.length);
});

test('the back button follows the language of the portfolio page', () => {
    const site = 'https://www.dudins.lv';
    for (const path of ['/projects/', '/en/projects/', '/de/projects/', '/ru/projects/']) {
        assert.equal(projectsPath(site + path, site), path);
    }
    assert.equal(projectsPath('https://example.com/en/projects/', site), null);
    assert.equal(projectsPath(`${site}/technical-documentation/about.html`, site), null);
    assert.equal(projectsPath('', site), null);
});

test('every PHP snippet has its own playground examples', () => {
    const snippets = readdirSync(content).flatMap((file) =>
        [...readFileSync(new URL(file, content), 'utf8').replace(/\r/g, '').matchAll(/```php\n([\s\S]*?)\n```/g)].map((m) => m[1]));
    for (const entry of EXAMPLES) assert.equal(snippets.filter((s) => s.includes(entry.for)).length, 1, entry.for);
    for (const code of snippets) assert.ok(examplesFor(code).length, code.slice(0, 60));
});

test('PHP only runs in a sandbox with no origin and no network', () => {
    const runner = readFileSync(new URL('../js/runner.js', import.meta.url), 'utf8');
    const frame = readFileSync(new URL('../sandbox.html', import.meta.url), 'utf8');
    assert.match(runner, /setAttribute\('sandbox', 'allow-scripts'\)/);
    assert.match(frame, /default-src 'none';/);
    assert.doesNotMatch(frame, /connect-src/);
    assert.match(frame, /self\.origin === 'null'/);
    for (const name of ['fetch', 'WebSocket', 'indexedDB']) assert.ok(frame.includes(`'${name}'`), name);
});

test('search finds headings before text, and needs every word', () => {
    const entries = indexSection(render('## Types\n\nA `bool` is <small>.\n\n### Arrays\n\nAn ordered map of types.\n\nSource: x'));
    assert.deepEqual(entries.map((e) => [e.id, e.section, e.text]), [
        ['types', 'Types', 'A bool is <small>.'],
        ['arrays', 'Types', 'An ordered map of types.'],
    ]);
    assert.deepEqual(search(entries, 'TYPES').map((e) => e.id), ['types', 'arrays']);
    assert.deepEqual(search(entries, 'ordered  map').map((e) => e.id), ['arrays']);
    assert.deepEqual(search(entries, 'ordered bool'), []);
    assert.deepEqual(search(entries, '  '), []);
    assert.equal(snippet(`${'a '.repeat(60)}needle`, 'needle'), `…${'a '.repeat(20)}needle`);
});

test('no printed output repeats what the examples show when run', () => {
    for (const file of readdirSync(content)) {
        assert.doesNotMatch(readFileSync(new URL(file, content), 'utf8'), /above example|following output|```text/i, file);
    }
});
