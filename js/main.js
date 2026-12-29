import { render } from './markdown.js';
import { renderChart } from './charts.js';
import { addPlaygrounds } from './playground.js';
import { indexSection, addSearch } from './search.js';

// The sections, in page order: one file each in content/.
const SECTIONS = [
    'what-is-php', 'what-can-php-do', 'first-page', 'types',
    'compared', 'features', 'internals', 'new-in-8-6',
    'releases', 'usage', 'authors', 'copyright', 'reference', 'about',
];

const main = document.querySelector('#main-doc');
const list = document.querySelector('.navbar__list');
const menuButton = document.querySelector('.menu-button');

const setMenu = (open) => {
    menuButton.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
};

menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
list.addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', (event) => event.key === 'Escape' && setMenu(false));

async function load(name) {
    const response = await fetch(`content/${name}.md`);
    if (!response.ok) throw new Error(`content/${name}.md: ${response.status}`);
    return response.text();
}

// Numbers a section's source and points to it from the heading.
function footnote(section, number) {
    const note = section.querySelector('.footnote');
    if (!note) return false;
    note.id = `source-${number}`;
    note.insertAdjacentHTML('afterbegin', `<sup>${number}</sup> `);
    section.querySelector('h2').insertAdjacentHTML('beforeend',
        `<sup><a href="#${note.id}" aria-label="Source ${number}">${number}</a></sup>`);
    return true;
}

// Marks the menu link of the section being read.
function followScroll(sections) {
    const update = () => {
        const atEnd = window.innerHeight + window.scrollY >= document.body.scrollHeight - 2;
        const passed = sections.filter((s) => s.getBoundingClientRect().top <= window.innerHeight / 3);
        const current = atEnd ? sections.at(-1) : passed.at(-1) ?? sections[0];
        for (const link of list.querySelectorAll('a')) {
            if (link.hash === `#${current.dataset.id}`) link.setAttribute('aria-current', 'true');
            else link.removeAttribute('aria-current');
        }
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
}

async function start() {
    const texts = await Promise.all(SECTIONS.map(load));
    let sources = 0;
    const entries = [];
    const sections = texts.map((text) => {
        const section = document.createElement('section');
        section.className = 'main-section';
        const html = render(text, renderChart);
        section.innerHTML = html;
        entries.push(...indexSection(html));
        const heading = section.querySelector('h2');
        section.dataset.id = heading.id;

        const item = document.createElement('li');
        const link = document.createElement('a');
        link.className = 'nav-link';
        link.href = `#${heading.id}`;
        link.textContent = heading.textContent;
        link.title = link.textContent;
        item.append(link);
        list.append(item);
        if (footnote(section, sources + 1)) sources++;
        return section;
    });
    main.append(...sections);
    addPlaygrounds(main);
    addSearch(entries);
    // The page was empty when the browser looked for the #anchor, so look again.
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    followScroll(sections);
}

start().catch((error) => {
    console.error(error);
    main.textContent = 'The documentation could not be loaded. Please reload the page.';
});
