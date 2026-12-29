// Runs PHP in the sandboxed frame of sandbox.html, cut off from this site and the network.
const TIME_LIMIT = 10000;
const runs = new Map();
let sandbox;
let lastId = 0;

const file = async (path) => {
    const response = await fetch(new URL(path, import.meta.url));
    if (!response.ok) throw new Error(`PHP could not be downloaded (${response.status})`);
    return response;
};

function openSandbox(wasm, glue) {
    return new Promise((resolve, reject) => {
        const frame = document.createElement('iframe');
        // Never add allow-same-origin: that would undo the sandbox.
        frame.setAttribute('sandbox', 'allow-scripts');
        const giveUp = setTimeout(() => {
            frame.remove();
            reject(new Error('PHP could not be started.'));
        }, TIME_LIMIT);
        frame.hidden = true;
        frame.title = 'PHP sandbox';
        addEventListener('message', ({ source, data }) => {
            if (source !== frame.contentWindow) return;
            if (data.ready) {
                clearTimeout(giveUp);
                frame.contentWindow.postMessage({ type: 'runtime', wasm, glue }, '*', [wasm]);
                resolve(frame.contentWindow);
            } else {
                runs.get(data.id)?.(data);
            }
        });
        frame.src = new URL('../sandbox.html', import.meta.url);
        document.body.append(frame);
    });
}

// Nothing is downloaded until the first Run.
function loadSandbox() {
    sandbox ??= Promise.all([
        file('../vendor/php-wasm/php-web.wasm').then((response) => response.arrayBuffer()),
        file('../vendor/php-wasm/php-web.mjs').then((response) => response.text()),
    ]).then(([wasm, glue]) => openSandbox(wasm, glue))
        .catch((error) => {
            sandbox = undefined;
            throw error;
        });
    return sandbox;
}

// Calls `onLine` for each line of output. `stop()` ends a run early.
export function runPhp(code, onLine) {
    let stop;
    const finished = new Promise((resolve, reject) => {
        const id = ++lastId;
        let frame;
        let timer;
        let over = false;
        const end = (settle, value) => {
            over = true;
            clearTimeout(timer);
            runs.delete(id);
            frame?.postMessage({ type: 'stop', id }, '*');
            settle(value);
        };
        stop = (reason = 'Stopped.') => end(reject, new Error(reason));
        loadSandbox().then((window) => {
            if (over) return;
            frame = window;
            runs.set(id, (data) => {
                if (data.line !== undefined) onLine(String(data.line));
                else if (data.done) end(resolve, String(data.version));
                else end(reject, new Error(data.failed));
            });
            timer = setTimeout(() => stop(`Stopped after ${TIME_LIMIT / 1000} seconds.`), TIME_LIMIT);
            frame.postMessage({ type: 'run', id, code }, '*');
        }, (error) => end(reject, error));
    });
    return { finished, stop: () => stop() };
}
