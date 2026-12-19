import { getExports, getMemory } from '@simlin/engine/internal/wasm';
import { readAllErrorDetails, SimlinError, simlin_error_free, simlin_error_get_code, simlin_error_get_message, } from './internal/error';
import { copyFromWasm, copyToWasm, free, malloc, stringToWasm } from './internal/memory';
export { ensureInitialized as loadEngine, getPanicMessage } from '@simlin/engine/internal/wasm';
export { SimlinError };
const HIT_PARTS = ['body', 'arrowhead', 'source', 'label'];
const TOOLS = ['stock', 'flow', 'aux', 'link', 'module'];
const POINTER_KINDS = ['touch', 'pencil', 'mouse'];
const PRESS_SIZE = 56;
const NATIVE_JSON = 0;
const decoder = new TextDecoder();
const engine = (name) => getExports()[name];
function withOutputs(call, read) {
    const outputs = malloc(12);
    try {
        const memory = () => new DataView(getMemory().buffer);
        for (const offset of [0, 4, 8]) {
            memory().setUint32(outputs + offset, 0, true);
        }
        const result = call(outputs, outputs + 4, outputs + 8);
        const error = memory().getUint32(outputs + 8, true);
        if (error !== 0) {
            const thrown = new SimlinError(simlin_error_get_message(error) ?? 'the engine refused', simlin_error_get_code(error), readAllErrorDetails(error));
            simlin_error_free(error);
            throw thrown;
        }
        return read(result, memory().getUint32(outputs, true), memory().getUint32(outputs + 4, true));
    }
    finally {
        free(outputs);
    }
}
function ownJson(_result, at, length) {
    try {
        return JSON.parse(decoder.decode(new Uint8Array(getMemory().buffer, at, length)));
    }
    finally {
        free(at);
    }
}
function withUids(uids, call) {
    const at = copyToWasm(new Uint8Array(Int32Array.from(uids).buffer));
    try {
        return call(at, uids.length);
    }
    finally {
        free(at);
    }
}
function withPress(press, call) {
    return withUids(press.selection, (selection, count) => {
        const at = malloc(PRESS_SIZE);
        try {
            const memory = new DataView(getMemory().buffer, at, PRESS_SIZE);
            memory.setFloat64(0, press.x, true);
            memory.setFloat64(8, press.y, true);
            memory.setUint8(16, press.hit === undefined ? 0 : 1);
            memory.setInt32(20, press.hit?.uid ?? 0, true);
            memory.setInt32(24, press.hit === undefined ? 0 : HIT_PARTS.indexOf(press.hit.part), true);
            memory.setInt32(28, press.tool === undefined ? 0 : TOOLS.indexOf(press.tool) + 1, true);
            memory.setUint32(32, selection, true);
            memory.setUint32(36, count, true);
            memory.setUint8(40, press.toggle ? 1 : 0);
            memory.setInt32(44, POINTER_KINDS.indexOf(press.pointer), true);
            memory.setFloat64(48, press.targetSlop, true);
            return call(at);
        }
        finally {
            free(at);
        }
    });
}
export class Drag {
    constructor(gesture) {
        this.gesture = gesture;
    }
    frame(x, y) {
        return withOutputs((buffer, length, error) => engine('simlin_gesture_frame')(this.gesture, x, y, buffer, length, error), (_result, at, length) => JSON.parse(decoder.decode(new Uint8Array(getMemory().buffer, at, length))));
    }
    release(x, y) {
        return withOutputs((buffer, length, error) => engine('simlin_gesture_commit')(this.gesture, x, y, buffer, length, error), ownJson);
    }
    dispose() {
        engine('simlin_gesture_unref')(this.gesture);
        this.gesture = 0;
    }
}
export class DiagramDocument {
    constructor(project) {
        this.models = new Map();
        this.project = project;
    }
    static open(data) {
        const at = copyToWasm(data);
        try {
            return new DiagramDocument(withOutputs((_buffer, _length, error) => engine('simlin_project_open_protobuf')(at, data.length, error), (project) => project));
        }
        finally {
            free(at);
        }
    }
    copy() {
        return withOutputs((_buffer, _length, error) => {
            const name = stringToWasm('');
            try {
                return engine('simlin_project_new')(name, error);
            }
            finally {
                free(name);
            }
        }, (project) => {
            const copy = new DiagramDocument(project);
            copy.replace(this);
            return copy;
        });
    }
    replace(from) {
        this.dropLibrary();
        withOutputs((_buffer, _length, error) => engine('simlin_project_replace_contents')(this.project, from.project, error), () => undefined);
    }
    serialize() {
        return withOutputs((buffer, length, error) => engine('simlin_project_serialize_protobuf')(this.project, buffer, length, error), (_result, at, length) => {
            const data = copyFromWasm(at, length);
            free(at);
            return data;
        });
    }
    scene(modelName) {
        const { project } = this.holding(modelName);
        const name = stringToWasm(modelName);
        try {
            return withOutputs((buffer, length, error) => engine('simlin_project_render_scene')(project, name, buffer, length, error), ownJson);
        }
        finally {
            free(name);
        }
    }
    hitTest(modelName, x, y, reach) {
        const model = this.model(modelName);
        const found = malloc(12);
        try {
            return withOutputs((_buffer, _length, error) => engine('simlin_model_hit_test')(model, x, y, reach, found, found + 4, found + 8, error), () => {
                const memory = new DataView(getMemory().buffer, found, 12);
                return memory.getUint8(0) === 0
                    ? undefined
                    : { uid: memory.getInt32(4, true), part: HIT_PARTS[memory.getInt32(8, true)] };
            });
        }
        finally {
            free(found);
        }
    }
    tap(modelName, press) {
        const model = this.model(modelName);
        return withPress(press, (at) => withOutputs((buffer, length, error) => engine('simlin_model_plan_tap')(model, at, buffer, length, error), ownJson));
    }
    drag(modelName, press) {
        const model = this.model(modelName);
        return withPress(press, (at) => withOutputs((_buffer, _length, error) => engine('simlin_gesture_begin')(model, at, error), (gesture) => (gesture === 0 ? undefined : new Drag(gesture))));
    }
    planDelete(modelName, uids) {
        const model = this.model(modelName);
        return withUids(uids, (at, count) => withOutputs((buffer, length, error) => engine('simlin_model_plan_delete')(model, at, count, buffer, length, error), ownJson));
    }
    planRename(modelName, from, to) {
        const model = this.model(modelName);
        const names = [stringToWasm(from), stringToWasm(to)];
        try {
            return withOutputs((buffer, length, error) => engine('simlin_model_plan_rename')(model, names[0], names[1], buffer, length, error), ownJson);
        }
        finally {
            names.forEach(free);
        }
    }
    apply(patch) {
        this.dropLibrary();
        const data = new TextEncoder().encode(JSON.stringify(patch));
        const at = copyToWasm(data);
        try {
            withOutputs((_buffer, _length, error) => engine('simlin_project_apply_patch')(this.project, at, data.length, 0, 1, 0, error), () => undefined);
        }
        finally {
            free(at);
        }
    }
    dispose() {
        this.dropLibrary();
        for (const model of this.models.values()) {
            engine('simlin_model_unref')(model);
        }
        this.models.clear();
        engine('simlin_project_unref')(this.project);
        this.project = 0;
    }
    dropLibrary() {
        this.library?.dispose();
        this.library = undefined;
    }
    holding(modelName) {
        try {
            this.ownModel(modelName);
            return this;
        }
        catch (e) {
            if (!(e instanceof SimlinError)) {
                throw e;
            }
        }
        this.library ?? (this.library = withOutputs((buffer, length, error) => engine('simlin_project_serialize_json')(this.project, NATIVE_JSON, 1, buffer, length, error), (_result, at, length) => {
            try {
                return new DiagramDocument(withOutputs((_buffer, _length, error) => engine('simlin_project_open_json')(at, length, NATIVE_JSON, error), (project) => project));
            }
            finally {
                free(at);
            }
        }));
        this.library.ownModel(modelName);
        return this.library;
    }
    model(modelName) {
        return this.holding(modelName).ownModel(modelName);
    }
    ownModel(modelName) {
        const known = this.models.get(modelName);
        if (known !== undefined) {
            return known;
        }
        const name = stringToWasm(modelName);
        try {
            const model = withOutputs((_buffer, _length, error) => engine('simlin_project_get_model')(this.project, name, error), (handle) => handle);
            this.models.set(modelName, model);
            return model;
        }
        finally {
            free(name);
        }
    }
}
//# sourceMappingURL=diagram-document.js.map