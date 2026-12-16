# Vendored: three.quarks 0.12.0

- Package: `three.quarks@0.12.0` (MIT, © Alchemist0823 — see
  `LICENSE-three.quarks`), fetched fresh from the npm registry as a
  tarball on 2026-12-16 (user-approved integration; eval reports in
  `../../repo-eval-2026-12-16/REPORT.md`).
- Tarball sha256: `e88c5d34e7bbd2a62f2e36af3fbadae9e1f0b63deba3eaaac622b764f751b7b6`
- Vendored file: `three.quarks.esm.js` (346 KB, unmodified
  `dist/three.quarks.esm.js` from the tarball)
  sha256: `39a4af03a1d5f3b0200b6412eb4986e3ade88d4944dc689ffd50228c24cc6f07`
- Why 0.12.0 and not latest: latest (0.18+) requires three ≥ 0.182;
  our vendored three is **r160**. 0.12.0 (three ≥ 0.157) is the pin
  verified against r160. Do not upgrade quarks without upgrading
  three, and vice versa — re-run `../vfx-test/run.mjs` after either.
- Usage: copy into an insert's `web/lib/` next to `three.module.js`,
  `kit.js`, `vfx.js`; import map needs both `three` and
  `three.quarks` (quarks imports bare `three`). Full API: `../VFX.md`.
- Known noise: `THREE.BufferAttribute: updateRange() is deprecated`
  console warnings on r160. Harmless.
