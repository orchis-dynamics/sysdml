import { ensureInitializedWith, instantiateFromSource, isInitialized, resolveSourceProvider, } from './wasm-runtime';
export { clearPanicMessage, configureWasm, getExports, getMemory, getPanicMessage, isInitialized, isUrl, reset, } from './wasm-runtime';
export async function init(wasmSource) {
    if (isInitialized()) {
        return;
    }
    const resolved = await resolveSourceProvider(wasmSource);
    if (resolved === undefined) {
        throw new Error('@simlin/engine: no WASM source supplied and this build bundles no libsimlin artifact; ' +
            'pass the wasm bytes, a WebAssembly.Module, or a URL to ready() or configureWasm().');
    }
    await instantiateFromSource(resolved);
}
export function ensureInitialized(wasmSource) {
    return ensureInitializedWith(init, wasmSource);
}
//# sourceMappingURL=wasm.supplied.js.map