// Turns a PHP example into an editor with a Run button and an output window under it.
// Until it is used, the code looks as it did before.
import { highlightPhp } from './highlight.js';
import { runPhp } from './runner.js';
import { examplesFor } from './examples.js';

const element = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    if (text) node.textContent = text;
    return node;
};

const button = (label, onClick) => {
    const node = element('button', 'play__button', label);
    node.type = 'button';
    node.addEventListener('click', onClick);
    return node;
};

const IDLE = 'Press Run to see what this code prints.';

function playground(pre) {
    const original = pre.querySelector('code').textContent;
    const box = element('div', 'play');

    // A transparent textarea lies exactly on top of the coloured code.
    const scroller = element('div', 'code play__scroller');
    const editor = element('div', 'play__editor');
    const colours = element('code', 'play__colours');
    colours.setAttribute('aria-hidden', 'true');
    const input = element('textarea', 'play__input');
    input.spellcheck = false;
    input.setAttribute('aria-label', 'PHP code, editable. Ctrl+Enter runs it.');
    input.setAttribute('autocapitalize', 'off');
    input.wrap = 'off';
    editor.append(colours, input);
    scroller.append(editor);

    const terminal = element('div', 'terminal');
    terminal.hidden = true;
    const status = element('span', 'terminal__status', 'Output');
    const output = element('pre', 'terminal__output', IDLE);
    output.setAttribute('aria-live', 'polite');
    terminal.append(status, output);

    let current;
    const show = (code) => {
        input.value = code;
        colours.innerHTML = `${highlightPhp(code)}\n`;
    };
    const stopButton = button('Stop', () => current?.stop());
    stopButton.hidden = true;

    async function run() {
        current?.stop();
        const lines = [];
        terminal.hidden = false;
        stopButton.hidden = false;
        status.textContent = 'Running… (the first run downloads PHP, about 3 MB)';
        output.textContent = '';
        const mine = runPhp(input.value, (line) => {
            lines.push(line);
            output.textContent = lines.join('\n');
        });
        current = mine;
        try {
            const version = await mine.finished;
            if (current !== mine) return;
            status.textContent = `Output (PHP ${version})`;
            output.textContent = lines.join('\n').trimEnd() || '(no output)';
        } catch (error) {
            if (current !== mine) return;
            status.textContent = 'Output';
            output.textContent = [...lines, error.message].join('\n');
        }
        stopButton.hidden = true;
    }

    // Stops any run and shows `code`, ready for the visitor to read and run.
    const load = (code) => {
        current?.stop();
        current = undefined;
        show(code);
        status.textContent = 'Output';
        output.textContent = IDLE;
        stopButton.hidden = true;
    };

    const choices = element('div', 'play__examples');
    choices.hidden = true;
    const variants = examplesFor(original);
    const choose = (chosen, code) => {
        for (const other of choices.querySelectorAll('button')) other.setAttribute('aria-pressed', String(other === chosen));
        load(code);
        terminal.hidden = false;
    };
    for (const [title, code] of [['Original', original], ...variants]) {
        const choice = button(title, () => choose(choice, code));
        choice.setAttribute('aria-pressed', String(title === 'Original'));
        choices.append(choice);
    }
    choices.append(element('p', 'play__note', 'Playground examples are written with AI, not copied from the PHP manual.'));

    const examplesButton = button('Show playground examples', () => {
        choices.hidden = !choices.hidden;
        examplesButton.setAttribute('aria-expanded', String(!choices.hidden));
        examplesButton.textContent = choices.hidden ? 'Show playground examples' : 'Hide playground examples';
    });
    examplesButton.setAttribute('aria-expanded', 'false');

    const bar = element('div', 'play__bar');
    bar.append(button('▶ Run', run), stopButton, button('Reset', () => {
        load(original);
        terminal.hidden = true;
        for (const [i, choice] of choices.querySelectorAll('button').entries()) choice.setAttribute('aria-pressed', String(i === 0));
    }));
    if (variants.length) bar.append(examplesButton);

    // The output window appears as soon as the visitor works with the code.
    input.addEventListener('focus', () => { terminal.hidden = false; });
    input.addEventListener('input', () => { colours.innerHTML = `${highlightPhp(input.value)}\n`; });
    let leaving = false;
    input.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            run();
        } else if (event.key === 'Tab' && !leaving && !event.shiftKey) {
            event.preventDefault();
            input.setRangeText('    ', input.selectionStart, input.selectionEnd, 'end');
            input.dispatchEvent(new Event('input'));
        }
        // Escape, then Tab, moves on to the next control.
        leaving = event.key === 'Escape';
    });

    show(original);
    box.append(choices, scroller, bar, terminal);
    pre.replaceWith(box);
}

export function addPlaygrounds(root) {
    for (const pre of root.querySelectorAll('pre.code--php')) playground(pre);
}
