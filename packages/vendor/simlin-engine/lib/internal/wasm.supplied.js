"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.reset = exports.isUrl = exports.isInitialized = exports.getPanicMessage = exports.getMemory = exports.getExports = exports.configureWasm = exports.clearPanicMessage = void 0;
exports.init = init;
exports.ensureInitialized = ensureInitialized;
const wasm_runtime_1 = require("./wasm-runtime");
var wasm_runtime_2 = require("./wasm-runtime");
Object.defineProperty(exports, "clearPanicMessage", { enumerable: true, get: function () { return wasm_runtime_2.clearPanicMessage; } });
Object.defineProperty(exports, "configureWasm", { enumerable: true, get: function () { return wasm_runtime_2.configureWasm; } });
Object.defineProperty(exports, "getExports", { enumerable: true, get: function () { return wasm_runtime_2.getExports; } });
Object.defineProperty(exports, "getMemory", { enumerable: true, get: function () { return wasm_runtime_2.getMemory; } });
Object.defineProperty(exports, "getPanicMessage", { enumerable: true, get: function () { return wasm_runtime_2.getPanicMessage; } });
Object.defineProperty(exports, "isInitialized", { enumerable: true, get: function () { return wasm_runtime_2.isInitialized; } });
Object.defineProperty(exports, "isUrl", { enumerable: true, get: function () { return wasm_runtime_2.isUrl; } });
Object.defineProperty(exports, "reset", { enumerable: true, get: function () { return wasm_runtime_2.reset; } });
async function init(wasmSource) {
    if ((0, wasm_runtime_1.isInitialized)()) {
        return;
    }
    const resolved = await (0, wasm_runtime_1.resolveSourceProvider)(wasmSource);
    if (resolved === undefined) {
        throw new Error('@simlin/engine: no WASM source supplied and this build bundles no libsimlin artifact; ' +
            'pass the wasm bytes, a WebAssembly.Module, or a URL to ready() or configureWasm().');
    }
    await (0, wasm_runtime_1.instantiateFromSource)(resolved);
}
function ensureInitialized(wasmSource) {
    return (0, wasm_runtime_1.ensureInitializedWith)(init, wasmSource);
}
//# sourceMappingURL=wasm.supplied.js.map