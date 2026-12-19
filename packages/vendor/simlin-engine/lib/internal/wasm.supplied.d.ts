import { type WasmSourceProvider } from './wasm-runtime';
export { clearPanicMessage, configureWasm, getExports, getMemory, getPanicMessage, isInitialized, isUrl, reset, } from './wasm-runtime';
export type { WasmConfig, WasmSource, WasmSourceProvider } from './wasm-runtime';
export declare function init(wasmSource?: WasmSourceProvider): Promise<void>;
export declare function ensureInitialized(wasmSource?: WasmSourceProvider): Promise<void>;
//# sourceMappingURL=wasm.supplied.d.ts.map