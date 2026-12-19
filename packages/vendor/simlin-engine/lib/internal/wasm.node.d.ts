import { type WasmSourceProvider } from './wasm-runtime';
export { clearPanicMessage, configureWasm, getExports, getMemory, getPanicMessage, isInitialized, isUrl, reset, } from './wasm-runtime';
export type { WasmConfig, WasmSource, WasmSourceProvider } from './wasm-runtime';
export declare function isNode(): boolean;
export declare function loadFileNode(pathOrUrl: string | URL): Promise<ArrayBuffer>;
export declare function init(wasmPathOrBuffer?: WasmSourceProvider): Promise<void>;
export declare function ensureInitialized(wasmSource?: WasmSourceProvider): Promise<void>;
//# sourceMappingURL=wasm.node.d.ts.map