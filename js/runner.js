const TIME_LIMIT = 10000;
let runtime;

// Nothing is downloaded until the first Run.
function loadRuntime() {
    runtime ??= fetch(new URL('../vendor/php-wasm/php-web.wasm', import.meta.url))
        .then((response) => {
            if (!response.ok) throw new Error(`PHP could not be downloaded (${response.status})`);
            return response.arrayBuffer();
        })
        .then((bytes) => WebAssembly.compile(bytes))
        .catch((error) => {
            runtime = undefined;
            throw error;
        });
    return runtime;
}

// Calls `onLine` for each line of output. `stop()` ends a run early.
export function runPhp(code, onLine) {
    let stop;
    const finished = new Promise((resolve, reject) => {
        let worker;
        let timer;
        let over = false;
        const end = (settle, value) => {
            over = true;
            clearTimeout(timer);
            worker?.terminate();
            settle(value);
        };
        stop = (reason = 'Stopped.') => end(reject, new Error(reason));
        loadRuntime().then((wasm) => {
            if (over) return;
            worker = new Worker(new URL('php-worker.js', import.meta.url), { type: 'module' });
            worker.onmessage = ({ data }) => {
                if (data.line !== undefined) onLine(data.line);
                else if (data.done) end(resolve, data.version);
                else end(reject, new Error(data.failed));
            };
            worker.onerror = (event) => end(reject, new Error(event.message || 'PHP could not be started.'));
            timer = setTimeout(() => stop(`Stopped after ${TIME_LIMIT / 1000} seconds.`), TIME_LIMIT);
            worker.postMessage({ wasm, code });
        }, (error) => end(reject, error));
    });
    return { finished, stop: () => stop() };
}
