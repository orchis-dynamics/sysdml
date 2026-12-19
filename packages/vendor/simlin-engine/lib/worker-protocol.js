"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VALID_REQUEST_TYPES = exports.WorkerState = void 0;
exports.serializeError = serializeError;
exports.deserializeError = deserializeError;
exports.isValidRequest = isValidRequest;
var WorkerState;
(function (WorkerState) {
    WorkerState["UNINITIALIZED"] = "UNINITIALIZED";
    WorkerState["INITIALIZING"] = "INITIALIZING";
    WorkerState["READY"] = "READY";
    WorkerState["FAILED"] = "FAILED";
})(WorkerState || (exports.WorkerState = WorkerState = {}));
function serializeError(err) {
    if (err instanceof Error) {
        const serialized = {
            name: err.name,
            message: err.message,
        };
        const errAny = err;
        if (typeof errAny['code'] === 'number') {
            serialized.code = errAny['code'];
        }
        if (Array.isArray(errAny['details'])) {
            serialized.details = errAny['details'];
        }
        return serialized;
    }
    return {
        name: 'Error',
        message: String(err),
    };
}
function deserializeError(serialized) {
    const err = new Error(serialized.message);
    err.name = serialized.name;
    if (serialized.code !== undefined) {
        err.code = serialized.code;
    }
    if (serialized.details !== undefined) {
        err.details = serialized.details;
    }
    return err;
}
exports.VALID_REQUEST_TYPES = new Set([
    'init',
    'isInitialized',
    'reset',
    'configureWasm',
    'projectOpenXmile',
    'projectOpenProtobuf',
    'projectOpenJson',
    'projectOpenVensim',
    'projectDispose',
    'projectGetModelCount',
    'projectGetModelNames',
    'projectGetModel',
    'projectIsSimulatable',
    'projectSerializeProtobuf',
    'projectSerializeJson',
    'projectSerializeXmile',
    'projectRenderSvg',
    'projectRenderPng',
    'projectGetErrors',
    'projectApplyPatch',
    'modelGetName',
    'modelDispose',
    'modelGetIncomingLinks',
    'modelGetIncomingLinksOf',
    'modelGetLinks',
    'modelGetLoops',
    'modelGetLatexEquation',
    'modelGetVarJson',
    'modelGetVarNames',
    'modelGetSimSpecsJson',
    'simNew',
    'simDispose',
    'simRunTo',
    'simRunToEnd',
    'simReset',
    'simGetTime',
    'simGetStepCount',
    'simGetValue',
    'simSetValue',
    'simGetSeries',
    'simGetVarNames',
    'simGetResults',
    'simGetLinks',
]);
function isValidRequest(msg) {
    if (typeof msg !== 'object' || msg === null)
        return false;
    const obj = msg;
    return (typeof obj['type'] === 'string' && exports.VALID_REQUEST_TYPES.has(obj['type']) && typeof obj['requestId'] === 'number');
}
//# sourceMappingURL=worker-protocol.js.map