// Copies the text of content/*.md from php.net, word for word: `npm run fetch`.
// Do not edit those files by hand (usage.md and reference.md are the exceptions).
import { writeFileSync } from 'node:fs';

const MANUAL = 'https://www.php.net/manual/en/';
const TODAY = new Date().toISOString().slice(0, 10);
const LICENCE = '© the PHP Documentation Group, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)';
const BLOCKS = new Set(['p', 'div', 'section', 'ul', 'ol', 'li', 'pre', 'blockquote', 'table', 'h1', 'h2', 'h3', 'h4']);
const VOID = new Set(['br', 'hr', 'img', 'input', 'meta', 'link']);
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', raquo: '»', copy: '©', mdash: '—', ndash: '–', hellip: '…' };

const decode = (text) => text.replace(/&(#x?[0-9a-f]+|\w+);/gi, (all, code) => {
    if (code[0] !== '#') return NAMED[code] ?? all;
    return String.fromCodePoint(Number(code[1].toLowerCase() === 'x' ? `0${code.slice(1)}` : code.slice(1)));
});

function parse(html) {
    const root = { tag: 'root', attrs: '', children: [] };
    const stack = [root];
    for (const [token] of html.matchAll(/<!--[\s\S]*?-->|<\/?[a-zA-Z][^>]*>|[^<]+|</g)) {
        const tag = token.match(/^<(\/?)([a-zA-Z][\w-]*)([\s\S]*?)\/?>$/);
        if (token.startsWith('<!--')) continue;
        if (!tag) stack.at(-1).children.push(decode(token));
        else if (tag[1]) {
            const open = stack.map((n) => n.tag).lastIndexOf(tag[2].toLowerCase());
            if (open > 0) stack.length = open;
        } else {
            const node = { tag: tag[2].toLowerCase(), attrs: tag[3], children: [] };
            stack.at(-1).children.push(node);
            if (!VOID.has(node.tag)) stack.push(node);
        }
    }
    return root;
}

const attr = (node, name) => node.attrs.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1] ?? '';

function* walk(node) {
    if (typeof node === 'string') return;
    yield node;
    for (const child of node.children) yield* walk(child);
}

const find = (node, test) => [...walk(node)].find(test);
const byId = (node, id) => find(node, (n) => attr(n, 'id') === id);
const textOf = (node) => (typeof node === 'string' ? node : node.tag === 'br' ? '\n' : node.children.map(textOf).join(''));
const squash = (text) => text.replace(/\s+/g, ' ').trim();

function inline(node, base) {
    if (typeof node === 'string') return node;
    if (node.tag === 'br') return ' ';
    if (node.tag === 'code' || node.tag === 'var') return `\`${squash(textOf(node))}\``;
    const inner = node.children.map((child) => inline(child, base)).join('');
    if (node.tag === 'a' && attr(node, 'href')) return `[${squash(inner)}](${new URL(decode(attr(node, 'href')), base).href})`;
    if (node.tag === 'em') return `*${squash(inner)}*`;
    if (node.tag === 'strong') return `**${squash(inner)}**`;
    return inner;
}

// Returns the Markdown blocks of everything inside `node`.
function blocks(node, base) {
    const out = [];
    let run = '';
    const flush = () => {
        if (squash(run)) out.push(squash(run));
        run = '';
    };
    for (const child of node.children) {
        if (typeof child === 'string' || !BLOCKS.has(child.tag)) {
            // A wrapper such as <span> may hold blocks of its own.
            if (typeof child !== 'string' && [...walk(child)].some((n) => BLOCKS.has(n.tag))) {
                flush();
                out.push(...blocks(child, base));
            } else run += inline(child, base);
            continue;
        }
        flush();
        if (child.tag === 'pre') {
            const parent = `${attr(node, 'class')} ${attr(child, 'class')}`;
            const language = parent.includes('phpcode') ? 'php' : parent.includes('shellcode') ? 'shell' : 'text';
            out.push(`\`\`\`${language}\n${textOf(child).replace(/^\n+|\s+$/g, '')}\n\`\`\``);
        } else if (child.tag === 'ul' || child.tag === 'ol') {
            out.push(child.children.filter((li) => li.tag === 'li')
                .map((li) => `- ${blocks(li, base).join(' ')}`).join('\n'));
        } else if (child.tag === 'table') {
            const rows = [...walk(child)].filter((n) => n.tag === 'tr').map((tr) =>
                `| ${tr.children.filter((c) => c.tag === 'td' || c.tag === 'th')
                    .map((c) => blocks(c, base).join(' ').replaceAll('|', '/')).join(' | ')} |`);
            const columns = rows[0].split('|').length - 2;
            out.push([rows[0], `|${'---|'.repeat(columns)}`, ...rows.slice(1)].join('\n'));
        } else if (child.tag === 'blockquote') {
            out.push(blocks(child, base).join('\n\n').replace(/^/gm, '> '));
        } else if (/^h\d$/.test(child.tag)) {
            if (child.tag === 'h4') out.push(`### ${squash(textOf(child))}`);
        } else if (!/manualnavbar|page-tools/.test(attr(child, 'class'))) {
            out.push(...blocks(child, base));
        }
    }
    flush();
    return out;
}

async function page(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${url}: ${response.status}`);
    const tree = parse(await response.text());
    return byId(tree, 'layout-content') ?? tree;
}

const need = (node, what) => {
    if (!node) throw new Error(`Not found on the page: ${what}`);
    return node;
};

// The manual prints what some examples output. The page runs them instead, so that is left out.
const OUTPUT_LEAD = /^(The above example (will|would) output|This will result in the following output|Output of the above example)[^\n]*:$/;

const withoutOutput = (parts) => parts.filter((part, i) =>
    !OUTPUT_LEAD.test(part) && !(OUTPUT_LEAD.test(parts[i - 1] ?? '') && part.startsWith('```')));

function write(name, title, url, parts, from) {
    if (!parts.length) throw new Error(`${name}: no text found`);
    const links = [url].flat().map((u) => `[${u.replace('https://www.', '')}](${u})`).join(', ');
    const source = `Source: ${from}. Copied word for word from ${links} on ${TODAY}.`;
    writeFileSync(new URL(`../content/${name}.md`, import.meta.url), `## ${title}\n\n${withoutOutput(parts).join('\n\n')}\n\n${source}\n`);
    console.log(name, parts.length, 'blocks');
}

async function manual(name, title, file, id) {
    const url = `${MANUAL}${file}.php`;
    const element = need(byId(await page(url), id), `#${id}`);
    write(name, title, id === file ? url : `${url}#${id}`, blocks(element, url), `PHP Manual, ${LICENCE}`);
}

const isoDate = (text) => {
    const [, d, month, y] = need(text.match(/(\d{1,2}) ([A-Z][a-z]{2}) (\d{4})/), `a date in "${text}"`);
    const m = 'JanFebMarAprMayJunJulAugSepOctNovDec'.indexOf(month) / 3 + 1;
    return `${y}-${String(m).padStart(2, '0')}-${d.padStart(2, '0')}`;
};

async function releases() {
    const url = 'https://www.php.net/supported-versions.php';
    const body = await page(url);
    const text = body.children.filter((n) => n.tag === 'p').flatMap((n) => blocks({ ...n, tag: 'div', children: [n] }, url));
    const table = need(find(body, (n) => n.tag === 'table'), 'the versions table');
    const rows = [...walk(table)].filter((n) => n.tag === 'tr').map((tr) => tr.children.filter((c) => c.tag === 'td').map(textOf))
        .filter((cells) => cells.length >= 4)
        .map(([branch, ...cells]) => [branch.match(/\d+\.\d+/)[0],
            // Cells such as "4 years ago" sit between the dates.
            ...cells.filter((cell) => /\d{4}/.test(cell)).slice(0, 3).map(isoDate)].join(' | '));
    text.push(['```chart-support', 'title: Supported Versions', `source: [php.net](${url}), ${TODAY}`, ...rows, '```'].join('\n'));
    write('releases', 'Supported Versions', url, text, 'PHP website, the PHP Group');
}

async function authors() {
    const url = 'https://www.php.net/credits.php';
    const table = need(find(await page(url), (n) => n.tag === 'table' && textOf(n).trim().startsWith('PHP Documentation')), 'documentation credits');
    const rows = [...walk(table)].filter((n) => n.tag === 'tr').map((tr) => tr.children.filter((c) => c.tag === 'td'))
        .filter((cells) => cells.length === 2)
        .map(([role, names]) => `- **${squash(textOf(role))}**: ${squash(textOf(names))}`);
    write('authors', 'PHP Documentation', url, [rows.join('\n')], 'PHP website, PHP Credits');
}

// A section made of passages from several pages. Each passage keeps the manual's own title.
// `picks` are [opening words, number of blocks]; without them the whole element is taken.
async function collection(name, title, passages) {
    const parts = [];
    const urls = [];
    for (const [file, id, picks, counterparts] of passages) {
        const url = `${MANUAL}${file}.php`;
        const response = await page(url);
        const element = need(byId(response, id), `#${id}`);
        const heading = find(element, (n) => /^h[1-4]$/.test(n.tag)) ?? find(response, (n) => /^h[1-4]$/.test(n.tag));
        const all = blocks(element, url).filter((block) => !block.startsWith('### '));
        const chosen = picks?.flatMap(([words, count = 1]) => {
            const from = all.findIndex((block) => block.includes(words));
            if (from < 0) throw new Error(`Not found in #${id}: ${words}`);
            return all.slice(from, from + count);
        }) ?? all;
        parts.push(`### ${squash(textOf(need(heading, `a title for #${id}`)))}`, ...chosen);
        // Links only: the other languages' documentation is not copied.
        if (counterparts) parts.push(`Compare: ${counterparts}`);
        urls.push(`${url}#${id}`);
    }
    write(name, title, urls, parts, `PHP Manual, ${LICENCE}`);
}

await collection('compared', 'PHP and Other Languages', [
    ['migration80.incompatible', 'migration80.incompatible.core.string-number-comparision', null,
        '[ECMAScript: IsLooselyEqual](https://tc39.es/ecma262/multipage/abstract-operations.html#sec-islooselyequal), [Python: Comparisons](https://docs.python.org/3/library/stdtypes.html#comparisons)'],
    ['language.variables.scope', 'language.variables.scope', [['The scope of a variable'], ['Any variable created inside', 3]],
        '[Python: Resolution of names](https://docs.python.org/3/reference/executionmodel.html#resolution-of-names)'],
    ['language.types.array', 'language.types.array', [['actually an ordered map']],
        '[Python: Mapping types](https://docs.python.org/3/library/stdtypes.html#typesmapping)'],
    ['language.oop5.overloading', 'language.oop5.overloading', [['Overloading in PHP provides'], ["PHP's interpretation of overloading"]],
        '[Java: Defining methods](https://docs.oracle.com/javase/tutorial/java/javaOO/methods.html)'],
    ['language.references.whatare', 'language.references.whatare', [['are not like C pointers']]],
]);
await collection('internals', 'History and Internals', [
    ['history.php', 'history.phpfi', [['successor to a product named PHP/FI', 3]]],
    ['history.php', 'history.php6'],
    ['features.gc.collecting-cycles', 'features.gc.collecting-cycles', [['Traditionally, reference counting']]],
    ['book.ffi', 'intro.ffi', [['This extension allows', 3]]],
    ['features.commandline.webserver', 'features.commandline.webserver', [['**Warning**', 4]]],
]);
await collection('features', 'Language Features', [
    ['language.operators.functional', 'example-2'],
    ['language.oop5.property-hooks', 'language.oop5.property-hooks.virtual', [['Virtual properties are properties'], ['**Example #6', 2]]],
    ['language.fibers', 'language.fibers.overview', [['Fibers represent full-stack', 4]]],
    ['language.generators.syntax', 'control-structures.yield.associative'],
    ['functions.first_class_callable_syntax', 'example-1'],
]);
await manual('what-is-php', 'What is PHP?', 'introduction', 'intro-whatis');
await manual('what-can-php-do', 'What can PHP do?', 'introduction', 'intro-whatcando');
await manual('first-page', 'Your first PHP-enabled page', 'tutorial.firstpage', 'tutorial.firstpage');
await manual('types', 'Types', 'language.types.intro', 'language.types.intro');
await manual('new-in-8-6', 'New Features in PHP 8.6', 'migration86.new-features', 'migration86.new-features.core');
await manual('copyright', 'Copyright', 'copyright', 'legalnotice');
await releases();
await authors();
