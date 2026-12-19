"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.reset = exports.isUrl = exports.isInitialized = exports.getPanicMessage = exports.getMemory = exports.getExports = exports.configureWasm = exports.clearPanicMessage = void 0;
exports.isNode = isNode;
exports.loadFileNode = loadFileNode;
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
function isFileUrl(path) {
    return path.startsWith('file://');
}
function isNode() {
    return typeof process !== 'undefined' && process.versions?.node !== undefined;
}
async function getDefaultNodeWasmPath() {
    const path = await Promise.resolve().then(() => __importStar(require('node:path')));
    return path.join(__dirname, '..', '..', 'core', 'libsimlin.wasm');
}
function getLocationHref() {
    if (typeof globalThis === 'undefined' || !('location' in globalThis)) {
        return undefined;
    }
    return globalThis.location?.href;
}
function getDefaultBrowserWasmUrl() {
    if (typeof document !== 'undefined') {
        const currentScript = document.currentScript;
        const scriptUrl = currentScript && 'src' in currentScript ? currentScript.src : undefined;
        const base = document.baseURI ?? scriptUrl ?? getLocationHref() ?? '';
        if (base) {
            return new URL('core/libsimlin.wasm', base).toString();
        }
    }
    const locationHref = getLocationHref();
    if (locationHref) {
        return new URL('core/libsimlin.wasm', locationHref).toString();
    }
    return './core/libsimlin.wasm';
}
async function loadFileNode(pathOrUrl) {
    const fs = await Promise.resolve().then(() => __importStar(require('node:fs/promises')));
    const nodeBuffer = await fs.readFile(pathOrUrl);
    const buffer = nodeBuffer.buffer;
    return buffer.slice(nodeBuffer.byteOffset, nodeBuffer.byteOffset + nodeBuffer.byteLength);
}
async function init(wasmPathOrBuffer) {
    if ((0, wasm_runtime_1.isInitialized)()) {
        return;
    }
    const resolved = (await (0, wasm_runtime_1.resolveSourceProvider)(wasmPathOrBuffer)) ??
        (isNode() ? await getDefaultNodeWasmPath() : getDefaultBrowserWasmUrl());
    if (typeof resolved === 'string' || resolved instanceof URL) {
        const pathOrUrl = resolved instanceof URL ? resolved.toString() : resolved;
        if (isNode() && (isFileUrl(pathOrUrl) || !(0, wasm_runtime_1.isUrl)(pathOrUrl))) {
            const fileTarget = isFileUrl(pathOrUrl) ? new URL(pathOrUrl) : pathOrUrl;
            await (0, wasm_runtime_1.instantiate)(await loadFileNode(fileTarget));
            return;
        }
    }
    await (0, wasm_runtime_1.instantiateFromSource)(resolved);
}
function ensureInitialized(wasmSource) {
    return (0, wasm_runtime_1.ensureInitializedWith)(init, wasmSource);
}
//# sourceMappingURL=wasm.node.js.map