export type WasmSource = string | URL | ArrayBuffer | Uint8Array | WebAssembly.Module;
export type WasmSourceProvider = WasmSource | (() => WasmSource | Promise<WasmSource>);
export interface WasmConfig {
    source?: WasmSourceProvider;
}
export declare function isUrl(path: string): boolean;
export declare function isWasmBytes(source: WasmSource): source is ArrayBuffer | Uint8Array;
export declare function resolveSourceProvider(source?: WasmSourceProvider): Promise<WasmSource | undefined>;
export declare function fetchWasm(url: string): Promise<ArrayBuffer>;
export declare function instantiate(source: ArrayBuffer | Uint8Array | WebAssembly.Module): Promise<void>;
export declare function instantiateFromSource(source: WasmSource): Promise<void>;
export declare function adoptInstance(exports: WebAssembly.Exports, fallbackMemory?: WebAssembly.Memory | null): void;
export declare function getExports(): WebAssembly.Exports;
export declare function getMemory(): WebAssembly.Memory;
export declare function isInitialized(): boolean;
export declare function ensureInitializedWith(init: (source?: WasmSourceProvider) => Promise<void>, source?: WasmSourceProvider): Promise<void>;
export declare function configureWasm(config?: WasmConfig): void;
export declare function getPanicMessage(): string | null;
export declare function clearPanicMessage(): void;
export declare function reset(): void;
//# sourceMappingURL=wasm-runtime.d.ts.map