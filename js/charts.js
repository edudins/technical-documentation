// Graphs drawn with HTML and CSS from the text of a ```chart-… block:
//
//   title: …            shown above the graph
//   source: [name](url)
//   label | value       chart-bars: one bar per line (percentages)
//   branch | released | active support until | security support until
//                       chart-support: one timeline row per line (ISO dates)
import { escapeHtml, inline } from './markdown.js';

export function parseChart(body) {
    const chart = { title: '', source: '', rows: [] };
    for (const line of body.split('\n')) {
        const field = line.match(/^(title|source):\s*(.*)/);
        if (field) chart[field[1]] = field[2];
        else if (line.includes('|')) chart.rows.push(line.split('|').map((cell) => cell.trim()));
    }
    return chart;
}

const day = (iso) => Date.parse(`${iso}T00:00:00Z`);

export function supportStatus([, released, activeUntil, securityUntil], now) {
    if (now < day(released)) return 'Not released';
    if (now <= day(activeUntil) + 86399999) return 'Active support';
    if (now <= day(securityUntil) + 86399999) return 'Security fixes only';
    return 'End of life';
}

const table = (head, rows) =>
    `<details><summary>Show as table</summary><div class="table-wrap"><table>` +
    `<thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead>` +
    `<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`).join('')}</tbody>` +
    `</table></div></details>`;

const figure = ({ title, source }, plot, data) =>
    `<figure class="chart"><figcaption><strong>${inline(title)}</strong>` +
    `<span class="chart__source">Source: ${inline(source)}</span></figcaption>${plot}${data}</figure>`;

function bars(chart) {
    const plot = chart.rows.map(([label, value]) =>
        `<div class="bar" title="${escapeHtml(label)}: ${Number(value)}%">` +
        `<span class="bar__label">${escapeHtml(label)}</span>` +
        `<span class="bar__track"><span class="bar__fill" style="--size:${Number(value) / 100}"></span>` +
        `<span class="bar__value">${Number(value)}%</span></span></div>`).join('');
    return figure(chart, plot, table(['Name', 'Share (%)'], chart.rows));
}

function support(chart, now) {
    const start = Math.min(...chart.rows.map((r) => day(r[1])));
    const end = Math.max(...chart.rows.map((r) => day(r[3])));
    const at = (time) => `${(((time - start) / (end - start)) * 100).toFixed(2)}%`;
    const span = (from, to, kind, text) =>
        `<span class="timeline__span timeline__span--${kind}" title="${text}" ` +
        `style="left:${at(day(from))};width:calc(${at(day(to))} - ${at(day(from))})"></span>`;

    // One piece of the "today" line in every row, so it starts and ends with the rows.
    const today = now > start && now < end ? `<span class="timeline__today" style="left:${at(now)}"></span>` : '';
    const rows = chart.rows.map((row) => {
        const [branch, released, active, security] = row.map(escapeHtml);
        return `<div class="timeline__row"><span class="timeline__label">PHP ${branch}` +
            `<small>${supportStatus(row, now)}</small></span><span class="timeline__track">` +
            span(released, active, 'active', `PHP ${branch}: active support ${released} to ${active}`) +
            span(active, security, 'security', `PHP ${branch}: security fixes ${active} to ${security}`) +
            `${today}</span></div>`;
    }).join('');

    const years = [];
    for (let year = new Date(start).getUTCFullYear() + 1; day(`${year}-01-01`) < end; year++) {
        years.push(`<span style="left:${at(day(`${year}-01-01`))}">${year}</span>`);
    }
    const plot =
        `<p class="legend">${[['active', 'Active support'], ['security', 'Security fixes only'], ['today', 'Today']]
            .map(([kind, name]) => `<span><span class="key key--${kind}"></span> ${name}</span>`).join('')}</p>` +
        `<div class="timeline">${rows}<div class="timeline__row"><span></span>` +
        `<span class="timeline__axis">${years.join('')}</span></div></div>`;
    return figure(chart, plot, table(['Branch', 'Released', 'Active until', 'Security until'], chart.rows));
}

export function renderChart(kind, body, now = Date.now()) {
    const chart = parseChart(body);
    if (kind === 'bars') return bars(chart);
    if (kind === 'support') return support(chart, now);
    return '';
}
