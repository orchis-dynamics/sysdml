import { SimlinError } from './internal/error';
import type { JsonProjectPatch } from './json-types';
import type { Scene, SceneElement } from './scene';
export { ensureInitialized as loadEngine, getPanicMessage } from '@simlin/engine/internal/wasm';
export { SimlinError };
export type HitPart = 'body' | 'arrowhead' | 'source' | 'label';
export type Tool = 'stock' | 'flow' | 'aux' | 'link' | 'module';
export type PointerKind = 'touch' | 'pencil' | 'mouse';
export interface Hit {
    readonly uid: number;
    readonly part: HitPart;
}
export interface Press {
    readonly x: number;
    readonly y: number;
    readonly hit: Hit | undefined;
    readonly tool: Tool | undefined;
    readonly selection: readonly number[];
    readonly toggle: boolean;
    readonly pointer: PointerKind;
    readonly targetSlop: number;
}
export interface Outcome {
    readonly commit: 'none' | 'select' | 'edit';
    readonly selection: readonly number[];
    readonly handoff: number | null;
    readonly details: boolean;
    readonly label: string;
    readonly patch: JsonProjectPatch | null;
}
export interface Frame {
    readonly kind: string | null;
    readonly commit: 'none' | 'select' | 'edit';
    readonly selection: readonly number[];
    readonly target: {
        readonly uid: number;
        readonly valid: boolean;
    } | null;
    readonly hidden: readonly number[];
    readonly elements: readonly SceneElement[];
}
export declare class Drag {
    private gesture;
    constructor(gesture: number);
    frame(x: number, y: number): Frame;
    release(x: number, y: number): Outcome;
    dispose(): void;
}
export declare class DiagramDocument {
    private project;
    private readonly models;
    private library;
    private constructor();
    static open(data: Uint8Array): DiagramDocument;
    copy(): DiagramDocument;
    replace(from: DiagramDocument): void;
    serialize(): Uint8Array;
    scene(modelName: string): Scene;
    hitTest(modelName: string, x: number, y: number, reach: number): Hit | undefined;
    tap(modelName: string, press: Press): Outcome;
    drag(modelName: string, press: Press): Drag | undefined;
    planDelete(modelName: string, uids: readonly number[]): JsonProjectPatch;
    planRename(modelName: string, from: string, to: string): JsonProjectPatch;
    apply(patch: JsonProjectPatch): void;
    dispose(): void;
    private dropLibrary;
    private holding;
    private model;
    private ownModel;
}
//# sourceMappingURL=diagram-document.d.ts.map