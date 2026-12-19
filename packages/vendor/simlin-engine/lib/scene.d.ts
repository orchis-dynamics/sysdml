export interface SceneRect {
    readonly left: number;
    readonly top: number;
    readonly right: number;
    readonly bottom: number;
}
export type ScenePaint = 'stock' | 'aux' | 'module' | 'alias' | 'valve' | 'flowPipeOuter' | 'flowPipeInner' | 'arrowheadFlow' | 'cloud' | 'connector' | 'connectorDashed' | 'arrowheadLink' | 'group';
export type SceneShape = {
    readonly type: 'rect';
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
    readonly cornerRadius: number;
    readonly paint: ScenePaint;
} | {
    readonly type: 'circle';
    readonly cx: number;
    readonly cy: number;
    readonly r: number;
    readonly paint: ScenePaint;
} | {
    readonly type: 'path';
    readonly d: readonly number[];
    readonly paint: ScenePaint;
};
export interface SceneLabel {
    readonly paint: 'label' | 'groupLabel';
    readonly anchor: 'start' | 'middle' | 'end';
    readonly baseline: 'alphabetic' | 'hanging';
    readonly fontSize: number;
    readonly fontWeight: number;
    readonly halo: boolean;
    readonly lines: ReadonlyArray<{
        readonly text: string;
        readonly x: number;
        readonly y: number;
    }>;
}
export interface SceneElement {
    readonly uid: number;
    readonly kind: 'group' | 'link' | 'flow' | 'stock' | 'cloud' | 'module' | 'aux' | 'alias';
    readonly layer: number;
    readonly ident: string | null;
    readonly isArrayed: boolean;
    readonly bounds: SceneRect;
    readonly shapes: readonly SceneShape[];
    readonly sparkline: {
        readonly x: number;
        readonly y: number;
        readonly width: number;
        readonly height: number;
    } | null;
    readonly label: SceneLabel | null;
}
export interface Scene {
    readonly version: number;
    readonly modelName: string;
    readonly contentBounds: SceneRect | null;
    readonly elements: readonly SceneElement[];
}
//# sourceMappingURL=scene.d.ts.map