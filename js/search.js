// Search over the page's own headings and text: Ctrl+K or "/" opens it.

const ENTITIES = { '&lt;': '<', '&gt;': '>', '&quot;': '"', '&amp;': '&' };

const plain = (html) => html
    .replace(/<p class="footnote">[\s\S]*?<\/p>|<sup>[\s\S]*?<\/sup>/g, '')
    // Blocks and table cells are separate words; inline marks are not.
    .replace(/<\/?(p|div|li|ul|h[2-4]|pre|table|tr|t[hd]|aside|figure|figcaption|details|summary)\b[^>]*>/g, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&(lt|gt|quot|amp);/g, (entity) => ENTITIES[entity])
    .replace(/\s+/g, ' ')
    .trim();

// One entry per heading of a section's HTML: the text up to the next heading.
export function indexSection(html) {
    const parts = html.split(/<h([2-4]) id="([^"]*)">([\s\S]*?)<\/h\1>/);
    const entries = [];
    for (let i = 1; i < parts.length; i += 4) {
        const title = plain(parts[i + 2]);
        entries.push({ id: parts[i + 1], title, section: entries[0]?.title ?? title, text: plain(parts[i + 3]) });
    }
    return entries;
}

// The entries holding every word of the query, best first. Headings count most.
export function search(entries, query, limit = 8) {
    const phrase = query.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!phrase) return [];
    const words = phrase.split(' ');
    const score = (entry) => {
        const title = entry.title.toLowerCase();
        const text = entry.text.toLowerCase();
        if (!words.every((word) => title.includes(word) || text.includes(word))) return 0;
        return 1 +
            (title.includes(phrase) ? 100 : 0) +
            words.filter((word) => title.includes(word)).length * 20 +
            (text.includes(phrase) ? 10 : 0) +
            Math.min(text.split(words[0]).length - 1, 9);
    };
    return entries.map((entry) => [score(entry), entry])
        .filter(([points]) => points)
        .sort((a, b) => b[0] - a[0])
        .slice(0, limit)
        .map(([, entry]) => entry);
}

// A short stretch of the text around the first match.
export function snippet(text, query, length = 120) {
    const lower = text.toLowerCase();
    const found = query.toLowerCase().split(/\s+/).filter(Boolean)
        .map((word) => lower.indexOf(word)).filter((at) => at >= 0);
    const from = Math.max(0, (found.length ? Math.min(...found) : 0) - 40);
    return `${from ? '…' : ''}${text.slice(from, from + length).trim()}${from + length < text.length ? '…' : ''}`;
}

// Puts `text` into `node`, with the query's words marked.
function mark(node, text, query) {
    const words = query.split(/\s+/).filter(Boolean)
        .map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const parts = words.length ? text.split(new RegExp(`(${words.join('|')})`, 'gi')) : [text];
    node.append(...parts.map((part, i) => {
        if (i % 2 === 0) return part;
        const hit = document.createElement('mark');
        hit.textContent = part;
        return hit;
    }));
}

// Wires the dialog of index.html to the entries.
export function addSearch(entries) {
    const opener = document.querySelector('.search-button');
    const dialog = document.querySelector('.search');
    const input = dialog.querySelector('.search__input');
    const list = dialog.querySelector('.search__results');
    const status = dialog.querySelector('.search__status');
    let active = 0;

    const select = (index) => {
        const options = [...list.children];
        if (!options.length) return input.removeAttribute('aria-activedescendant');
        active = (index + options.length) % options.length;
        options.forEach((option, i) => option.setAttribute('aria-selected', String(i === active)));
        input.setAttribute('aria-activedescendant', options[active].id);
        options[active].scrollIntoView({ block: 'nearest' });
    };

    const go = (id) => {
        dialog.close();
        if (location.hash === `#${id}`) document.getElementById(id).scrollIntoView();
        else location.hash = id;
        const heading = document.getElementById(id);
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
    };

    const show = () => {
        const query = input.value.trim();
        list.replaceChildren(...search(entries, query).map((entry, i) => {
            const link = document.createElement('a');
            link.className = 'search__result';
            link.href = `#${entry.id}`;
            link.id = `result-${i}`;
            link.setAttribute('role', 'option');
            link.tabIndex = -1;
            const title = document.createElement('strong');
            mark(title, entry.title, query);
            const where = document.createElement('small');
            where.textContent = entry.title === entry.section ? '' : entry.section;
            const text = document.createElement('span');
            mark(text, snippet(entry.text, query), query);
            link.append(title, where, text);
            link.addEventListener('click', (event) => {
                if (event.ctrlKey || event.metaKey || event.shiftKey) return;
                event.preventDefault();
                go(entry.id);
            });
            return link;
        }));
        input.setAttribute('aria-expanded', String(list.children.length > 0));
        status.textContent = !query ? 'Type to search the page.'
            : list.children.length ? '↑ ↓ to choose, Enter to open, Esc to close' : `Nothing found for “${query}”.`;
        select(0);
    };

    const open = () => {
        if (dialog.open) return;
        dialog.showModal();
        input.select();
        show();
    };

    opener.addEventListener('click', open);
    opener.hidden = false;
    dialog.querySelector('.search__close').addEventListener('click', () => dialog.close());
    // A click on the dimmed page, outside the box, closes it.
    dialog.addEventListener('click', (event) => event.target === dialog && dialog.close());
    input.addEventListener('input', show);
    input.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            select(active + (event.key === 'ArrowDown' ? 1 : -1));
        } else if (event.key === 'Enter' && !event.isComposing) {
            event.preventDefault();
            list.children[active]?.click();
        }
    });
    document.addEventListener('keydown', (event) => {
        const typing = event.target.closest('input, textarea, select, [contenteditable]');
        const shortcut = (event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey)) ||
            (event.key === '/' && !typing && !event.ctrlKey && !event.metaKey && !event.altKey);
        if (!shortcut) return;
        event.preventDefault();
        open();
    });
}
