# Vendored @simlin/engine

Built from source and vendored by `scripts/update-simlin.sh`. Do not edit
by hand — rerun the script to update.

- Upstream: https://github.com/bpowers/simlin.git (`src/engine`)
- Commit: 5ab14095a4294cab832c3eab299e9ee02d68c426
- Package version: 2.0.0
- Vendored on: 2026-12-19
- License: Apache-2.0 (see LICENSE)
- Local transformations: `scripts` and `devDependencies` removed from
  package.json so workspace-wide `pnpm -r` commands and installs skip
  the upstream build/test tooling; `private: true` added so this vendored
  copy is never published to npm (it is bundled into `@sysdml/simulator`).
