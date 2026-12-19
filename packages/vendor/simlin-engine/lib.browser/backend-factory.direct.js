import { DirectBackend } from './direct-backend';
let sharedBackend = null;
export function getBackend() {
    if (!sharedBackend) {
        sharedBackend = new DirectBackend();
    }
    return sharedBackend;
}
export function resetBackend() {
    sharedBackend = null;
}
//# sourceMappingURL=backend-factory.direct.js.map