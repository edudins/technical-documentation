// Runs one piece of PHP and then is thrown away, so every run starts clean and an
// endless loop can be stopped without freezing the page.
import createPhp from '../vendor/php-wasm/php-web.mjs';

// Enough for any example, and keeps a runaway loop from filling the memory.
const MAX_LINES = 5000;

onmessage = async ({ data: { wasm, code } }) => {
    let lines = 0;
    let running = false;
    const print = (line) => {
        if (running && lines++ < MAX_LINES) postMessage({ line });
    };
    try {
        const php = await createPhp({
            print,
            printErr: print,
            // The runtime is downloaded and compiled once, by the page.
            instantiateWasm(imports, done) {
                WebAssembly.instantiate(wasm, imports).then((instance) => done(instance, wasm));
                return {};
            },
        });
        const version = php.ccall('phpw_exec', 'string', ['string'], ['phpversion();']);
        running = true;
        php.ccall('phpw_run', null, ['string'], [`?>${code}`]);
        postMessage({ done: true, version });
    } catch (error) {
        postMessage({ failed: String(error) });
    }
};
