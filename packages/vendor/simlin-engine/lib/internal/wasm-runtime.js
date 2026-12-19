"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isUrl = isUrl;
exports.isWasmBytes = isWasmBytes;
exports.resolveSourceProvider = resolveSourceProvider;
exports.fetchWasm = fetchWasm;
exports.instantiate = instantiate;
exports.instantiateFromSource = instantiateFromSource;
exports.adoptInstance = adoptInstance;
exports.getExports = getExports;
exports.getMemory = getMemory;
exports.isInitialized = isInitialized;
exports.ensureInitializedWith = ensureInitializedWith;
exports.configureWasm = configureWasm;
exports.getPanicMessage = getPanicMessage;
exports.clearPanicMessage = clearPanicMessage;
exports.reset = reset;
let wasmExports = null;
let wasmMemory = null;
let initPromise = null;
let wasmSourceOverride = null;
function isUrl(path) {
    return path.startsWith('http://') || path.startsWith('https://') || path.startsWith('file://');
}
function isWasmBytes(source) {
    return source instanceof ArrayBuffer || source instanceof Uint8Array;
}
async function resolveSourceProvider(source) {
    const provider = source ?? wasmSourceOverride ?? undefined;
    if (provider === undefined) {
        return undefined;
    }
    return typeof provider === 'function' ? await provider() : provider;
}
async function fetchWasm(url) {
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
async function instantiate(source) {
    const module = source instanceof WebAssembly.Module ? source : await WebAssembly.compile(toArrayBuffer(source));
    const memory = new WebAssembly.Memory({ initial: 256, maximum: 16384 });
    const instance = await WebAssembly.instantiate(module, { env: { memory } });
    adoptInstance(instance.exports, memory);
}
async function instantiateFromSource(source) {
    if (source instanceof WebAssembly.Module || isWasmBytes(source)) {
        await instantiate(source);
        return;
    }
    await instantiate(await fetchWasm(source instanceof URL ? source.toString() : source));
}
function adoptInstance(exports, fallbackMemory = null) {
    wasmExports = exports;
    wasmMemory = exports.memory instanceof WebAssembly.Memory ? exports.memory : fallbackMemory;
    const initFn = exports.simlin_init;
    if (initFn) {
        initFn();
    }
}
function getExports() {
    if (wasmExports === null) {
        throw new Error('WASM not initialized. Call Project.open() or ready() first.');
    }
    return wasmExports;
}
function getMemory() {
    if (wasmMemory === null) {
        throw new Error('WASM not initialized. Call Project.open() or ready() first.');
    }
    return wasmMemory;
}
function isInitialized() {
    return wasmExports !== null;
}
async function ensureInitializedWith(init, source) {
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
function configureWasm(config = {}) {
    if (wasmExports !== null || initPromise !== null) {
        throw new Error('WASM already initialized');
    }
    wasmSourceOverride = config.source ?? null;
}
function getPanicMessage() {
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
function clearPanicMessage() {
    if (wasmExports === null) {
        return;
    }
    const fn = wasmExports.simlin_clear_panic_message;
    if (fn) {
        fn();
    }
}
function reset() {
    wasmExports = null;
    wasmMemory = null;
    initPromise = null;
    wasmSourceOverride = null;
}
//# sourceMappingURL=wasm-runtime.js.map