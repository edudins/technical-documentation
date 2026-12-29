// A small Markdown reader: only what the files in content/ use.
// Headings, paragraphs, lists, tables, fenced code, "> " notes and inline marks.
// All text is escaped first, so a content file cannot inject HTML.
import { highlightPhp } from './highlight.js';

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

export const escapeHtml = (text) => text.replace(/[&<>"]/g, (char) => ENTITIES[char]);

export const slug = (text) =>
    text.toLowerCase().replace(/`/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const SAFE_URL = /^(https?:\/\/|mailto:|#)/;

export function inline(text) {
    const codes = [];
    // Code spans are set aside so that marks inside them stay as they are.
    const marked = escapeHtml(text.replace(/`([^`]+)`/g, (_, code) => `\u0000${codes.push(code) - 1}\u0000`))
        .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (all, label, url) =>
            SAFE_URL.test(url) ? `<a href="${url}">${label}</a>` : all)
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\*([^*]+)\*/g, '<em>$1</em>');
    return marked.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code class="inline-code">${escapeHtml(codes[i])}</code>`);
}

const cells = (row) => row.replace(/^\||\|$/g, '').split('|').map((cell) => inline(cell.trim()));

const tableRow = (row, tag) => `<tr>${cells(row).map((cell) => `<${tag}>${cell}</${tag}>`).join('')}</tr>`;

// Where a paragraph or a list item ends.
const BLOCK_START = /^(#{2,4} |- |> |```|\||Source: )/;

// `chart` turns the body of a ```chart-<kind> block into HTML (see charts.js).
export function render(source, chart = () => '') {
    const lines = source.replace(/\r\n/g, '\n').split('\n');
    const out = [];
    let i = 0;
    const takeWhile = (test) => {
        const taken = [];
        while (i < lines.length && test(lines[i])) taken.push(lines[i++]);
        return taken;
    };

    while (i < lines.length) {
        const line = lines[i];
        const heading = line.match(/^(#{2,4}) (.+)/);
        if (!line.trim()) {
            i++;
        } else if (heading) {
            const level = heading[1].length;
            out.push(`<h${level} id="${slug(heading[2])}">${inline(heading[2])}</h${level}>`);
            i++;
        } else if (line.startsWith('Source: ')) {
            out.push(`<p class="footnote">${inline(line)}</p>`);
            i++;
        } else if (line.startsWith('```')) {
            const language = line.slice(3).trim();
            i++;
            const body = takeWhile((l) => !l.startsWith('```')).join('\n');
            i++;
            if (language.startsWith('chart-')) out.push(chart(language.slice(6), body));
            else if (language === 'php') out.push(`<pre class="code code--php"><code>${highlightPhp(body)}</code></pre>`);
            else out.push(`<pre class="code"><code>${escapeHtml(body)}</code></pre>`);
        } else if (line.startsWith('> ')) {
            const body = takeWhile((l) => l.startsWith('>')).map((l) => l.replace(/^> ?/, ''));
            out.push(`<aside class="note">${render(body.join('\n'), chart)}</aside>`);
        } else if (line.startsWith('- ')) {
            const items = [];
            while (i < lines.length && lines[i].startsWith('- ')) {
                const first = lines[i++].slice(2);
                const rest = takeWhile((l) => l.startsWith('  ')).map((l) => l.trim());
                items.push(`<li>${inline([first, ...rest].join(' '))}</li>`);
            }
            out.push(`<ul>${items.join('')}</ul>`);
        } else if (line.startsWith('|')) {
            const [head, , ...rows] = takeWhile((l) => l.startsWith('|'));
            out.push(`<div class="table-wrap"><table><thead>${tableRow(head, 'th')}</thead>` +
                `<tbody>${rows.map((row) => tableRow(row, 'td')).join('')}</tbody></table></div>`);
        } else {
            const body = takeWhile((l) => l.trim() && !BLOCK_START.test(l));
            // A line that only looks like a block start still has to be consumed.
            if (!body.length) body.push(lines[i++]);
            out.push(`<p>${inline(body.join(' '))}</p>`);
        }
    }
    return out.join('\n');
}
