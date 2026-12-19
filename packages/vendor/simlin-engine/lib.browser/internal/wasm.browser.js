import * as wasmModule from '../../core/libsimlin-browser.wasm';
import { adoptInstance, ensureInitializedWith, instantiateFromSource, isInitialized, resolveSourceProvider, } from './wasm-runtime';
export { clearPanicMessage, configureWasm, getExports, getMemory, getPanicMessage, isInitialized, isUrl, reset, } from './wasm-runtime';
export async function init(wasmSource) {
    if (isInitialized()) {
        return;
    }
    const resolved = await resolveSourceProvider(wasmSource);
    if (resolved === undefined) {
        adoptInstance(wasmModule);
        return;
    }
    await instantiateFromSource(resolved);
}
export function ensureInitialized(wasmSource) {
    return ensureInitializedWith(init, wasmSource);
}
//# sourceMappingURL=wasm.browser.js.map