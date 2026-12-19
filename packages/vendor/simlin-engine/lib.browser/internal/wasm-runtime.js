let wasmExports = null;
let wasmMemory = null;
let initPromise = null;
let wasmSourceOverride = null;
export function isUrl(path) {
    return path.startsWith('http://') || path.startsWith('https://') || path.startsWith('file://');
}
export function isWasmBytes(source) {
    return source instanceof ArrayBuffer || source instanceof Uint8Array;
}
export async function resolveSourceProvider(source) {
    const provider = source ?? wasmSourceOverride ?? undefined;
    if (provider === undefined) {
        return undefined;
    }
    return typeof provider === 'function' ? await provider() : provider;
}
export async function fetchWasm(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Failed to load WASM from ${url}: ${response.status} ${response.statusText}`);
    }
    return response.arrayBuffer();
}
function toArrayBuffer(bytes) {
    if (bytes instanceof ArrayBuffer) {
        return bytes;
    }
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    return copy.buffer;
}
export async function instantiate(source) {
    const module = source instanceof WebAssembly.Module ? source : await WebAssembly.compile(toArrayBuffer(source));
    const memory = new WebAssembly.Memory({ initial: 256, maximum: 16384 });
    const instance = await WebAssembly.instantiate(module, { env: { memory } });
    adoptInstance(instance.exports, memory);
}
export async function instantiateFromSource(source) {
    if (source instanceof WebAssembly.Module || isWasmBytes(source)) {
        await instantiate(source);
        return;
    }
    await instantiate(await fetchWasm(source instanceof URL ? source.toString() : source));
}
export function adoptInstance(exports, fallbackMemory = null) {
    wasmExports = exports;
    wasmMemory = exports.memory instanceof WebAssembly.Memory ? exports.memory : fallbackMemory;
    const initFn = exports.simlin_init;
    if (initFn) {
        initFn();
    }
}
export function getExports() {
    if (wasmExports === null) {
        throw new Error('WASM not initialized. Call Project.open() or ready() first.');
    }
    return wasmExports;
}
export function getMemory() {
    if (wasmMemory === null) {
        throw new Error('WASM not initialized. Call Project.open() or ready() first.');
    }
    return wasmMemory;
}
export function isInitialized() {
    return wasmExports !== null;
}
export async function ensureInitializedWith(init, source) {
    if (wasmExports !== null) {
        return;
    }
    if (initPromise !== null) {
        await initPromise;
        return;
    }
    initPromise = init(source);
    try {
        await initPromise;
    }
    finally {
        initPromise = null;
    }
}
export function configureWasm(config = {}) {
    if (wasmExports !== null || initPromise !== null) {
        throw new Error('WASM already initialized');
    }
    wasmSourceOverride = config.source ?? null;
}
export function getPanicMessage() {
    if (wasmExports === null || wasmMemory === null) {
        return null;
    }
    const fn = wasmExports.simlin_get_panic_message;
    if (!fn) {
        return null;
    }
    const ptr = fn();
    if (ptr === 0) {
        return null;
    }
    const view = new Uint8Array(wasmMemory.buffer);
    let end = ptr;
    const limit = Math.min(ptr + 8192, view.length);
    while (end < limit && view[end] !== 0) {
        end++;
    }
    return new TextDecoder().decode(view.slice(ptr, end));
}
export function clearPanicMessage() {
    if (wasmExports === null) {
        return;
    }
    const fn = wasmExports.simlin_clear_panic_message;
    if (fn) {
        fn();
    }
}
export function reset() {
    wasmExports = null;
    wasmMemory = null;
    initPromise = null;
    wasmSourceOverride = null;
}
//# sourceMappingURL=wasm-runtime.js.map