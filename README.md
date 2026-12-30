# Top EV Car Repository — Cinematic MERN Rebuild

> This README is the implementation source of truth.
>
> A task may only be marked complete after implementation AND verification.
> Do not skip dependencies.
> Record blockers explicitly.

---

## Preservation Baseline Record

- **Original Branch / Commit (`origin/main`):** `main` at `97a5511` (`Merge pull request #9 from AryanAnand-25raj/sound`)
- **Preservation Tag (origin/main baseline):** `legacy-static-baseline` (`97a5511`)
- **Preservation Branch & Tag (full working snapshot including `web-platform-showcase`):** `preserve/legacy-static` / `legacy-static-snapshot` (`92cbf89`)
- **Active Rebuild Branch:** `feat/cinematic-mern-rebuild`
- **Preserved Static Directory:** `legacy-static/` (`137` legacy files verified present, `0` missing; original `README.md` archived at `legacy-static/README.md`)
- **Baseline Screenshots:** `docs/baseline-screenshots/index.png`, `docs/baseline-screenshots/home.png`, `docs/baseline-screenshots/tata-motors.png`, `docs/baseline-screenshots/tata-motors-ev.png`

---

## Mandatory Verbatim Disclaimers

- **Header:** `Fan project, not linked to the brands.`
- **Under specifications:** `Price, year and mileage are examples.`

---

## Task 0 — Preserve the existing project
Dependencies: none

- [x] 0.1 Record current branch/commit (`main` @ `97a5511`; snapshot @ `92cbf89`)
- [x] 0.2 Create preservation branch/tag (`preserve/legacy-static`, `legacy-static-baseline`, `legacy-static-snapshot`)
- [x] 0.3 Preserve original static source under `legacy-static/` if migration requires it
- [x] 0.4 Verify original files remain recoverable (`137/137` legacy files verified in `legacy-static/` + git tags/branch)
- [x] 0.5 Record baseline screenshots where possible (`docs/baseline-screenshots/*.png` captured via headless Chrome)

Verification:
- [x] Original project can still be inspected/restored
- [x] No brand/model content has been silently deleted

---

## Task 1 — Audit and freeze catalog baseline
Dependencies: Task 0

- [x] 1.1 Parse legacy brand registry (`scripts/build-catalog-manifest.mjs` -> `legacy-static/assets/js/brands-data.js`)
- [x] 1.2 Parse Tata page data (`legacy-static/data/brands/tata.json` cross-checked against `legacy-static/tata-motors-ev.html`)
- [x] 1.3 Create verified catalog manifest (`data/verified-catalog-manifest.json` & `docs/catalog-audit-discrepancies.md`)
- [x] 1.4 Confirm 21 brands
- [x] 1.5 Confirm all audited model entries (`51` verified entries)
- [x] 1.6 Add Mercedes discrepancy note (`5 EQ body styles` summary vs. `4` verified model objects)
- [x] 1.7 Add verified-vs-illustrative field conventions

Verification:
- [x] Catalog validator passes (`node scripts/validate-catalog.mjs` -> `PASS`)
- [x] No source entry is omitted (`21/21` brands, `51/51` models, all legacy images verified on disk)

---

## Task 2 — Create workspace
Dependencies: Task 1

- [x] 2.1 Create `apps/client` (`@top-ev/client` Vite + React 19 + TypeScript + Vitest)
- [x] 2.2 Create `apps/server` (`@top-ev/server` Express 5 + Mongoose + TypeScript + Vitest/Supertest)
- [x] 2.3 Create `packages/shared` (`@top-ev/shared` TypeScript + Zod)
- [x] 2.4 Create `scripts/` (`build-catalog-manifest.mjs`, `validate-catalog.mjs`)
- [x] 2.5 Add workspace scripts (`build`, `typecheck`, `lint`, `test`, `validate:catalog`, `dev:server`, `dev:client`)
- [x] 2.6 Add `.editorconfig`/`.gitignore`/env examples (`.editorconfig`, `.gitignore`, `.env.example`, `apps/client/.env.example`, `apps/server/.env.example`)
- [x] 2.7 Lock dependencies (`package-lock.json` locked across 395 workspace packages)

Verification:
- [x] Clean install succeeds (`npm install` exit 0)
- [x] Workspace scripts execute (`validate:catalog`, `build`, `typecheck`, `lint`, `test` all exit 0)

---

## Task 3 — Build MERN backend foundation
Dependencies: Task 2

- [x] 3.1 Configure Express (`apps/server/src/app.ts`, `helmet`, JSON/URL-encoded parsing)
- [x] 3.2 Configure MongoDB connection (`apps/server/src/config/database.ts` with Mongoose state tracking & graceful disconnect)
- [x] 3.3 Add environment validation (`apps/server/src/config/env.ts` with strict Zod validation)
- [x] 3.4 Add `/api/health` (`apps/server/src/routes/health.routes.ts`)
- [x] 3.5 Add error middleware (`apps/server/src/middleware/error-handler.ts`: `AppError`, 404, Zod, JSON syntax, 413, safe 500)
- [x] 3.6 Add CORS allowlist (`CORS_ORIGINS` explicit origin allowlist rejecting untrusted origins with 403)
- [x] 3.7 Add request limits (body size limits + `apps/server/src/middleware/rate-limit.ts`)

Verification:
- [x] API tests pass (`apps/server/src/__tests__/foundation.test.ts` — 8/8 passed)
- [x] Invalid configuration fails safely (invalid `MONGODB_URI` and wildcard `CORS_ORIGINS` rejected)

---

## Task 4 — Implement domain schemas
Dependencies: Task 3

- [x] 4.1 Brand schema (`packages/shared/src/schemas/brand.ts` + `apps/server/src/models/Brand.ts`)
- [x] 4.2 Vehicle schema (`packages/shared/src/schemas/vehicle.ts` + `apps/server/src/models/Vehicle.ts`)
- [x] 4.3 ModelAsset schema (`packages/shared/src/schemas/experience.ts` + `apps/server/src/models/ModelAsset.ts`)
- [x] 4.4 ExperienceProfile schema (`packages/shared/src/schemas/experience.ts` + `apps/server/src/models/ExperienceProfile.ts`)
- [x] 4.5 Shared validation schemas (`packages/shared/src/schemas/*` + `Discrepancy.ts`)
- [x] 4.6 Provenance/status fields (`provenance`, `status`, `verifiedFromLegacy`, `verificationNotes`, `display.isIllustrative`)

Verification:
- [x] Schema tests pass (`packages/shared`: 7/7; `apps/server/models.test.ts`: 4/4)
- [x] Invalid records are rejected (bad slugs, non-hex colors, negative rangeKm, unsupported asset source, out-of-range gearSlot)

---

## Task 5 — Seed complete legacy catalog
Dependencies: Task 4

- [x] 5.1 Seed 21 brands (`apps/server/src/seed/build-seed-data.ts` + `seed-database.ts` + `scripts/seed-db.mjs`)
- [x] 5.2 Seed every audited model (`51` verified vehicles + `51` ModelAssets + `6` provisional featured ExperienceProfiles)
- [x] 5.3 Preserve aliases/spelling from source (`Curvv.ev (Series X)`, `Citroën ëC3`, `Urban Cruiser EV (Ebella)`, etc.)
- [x] 5.4 Flag illustrative values (`display.isIllustrative` + EV-accurate detail chapters with zero ICE claims)
- [x] 5.5 Seed discrepancy notes (includes `mercedes-benz-model-count-mismatch`)

Verification:
- [x] Count comparison passes (`apps/server/src/__tests__/seed.test.ts`: 21 brands, 51 vehicles, 4 Mercedes models, 6 gear slots)
- [x] Snapshot/fixture comparison passes (100% parity with `data/verified-catalog-manifest.json` + Mongoose `.validateSync()` on all records; live MongoDB upsert ready via `npm run seed` once `MONGODB_URI` is supplied)

---

## Task 6 — Implement catalog API
Dependencies: Task 5

- [x] 6.1 `GET /api/brands` (`apps/server/src/controllers/catalog.controller.ts` + `routes/catalog.routes.ts`)
- [x] 6.2 `GET /api/brands/:slug` (canonical brand slugs + legacy short aliases e.g. `tata` -> `tata-motors`)
- [x] 6.3 `GET /api/vehicles` (supports `brand`, `featured`, `search`, `limit` queries with Zod validation)
- [x] 6.4 `GET /api/vehicles/:slug` (returns vehicle + linked brand, modelAsset, and experienceProfile)
- [x] 6.5 Brand filtering (`?brand=tata` & `?brand=tata-motors` verified across 51 models)
- [x] 6.6 `GET /api/experience/featured` (ordered 6-gear featured lineup with linked vehicle + modelAsset + brand)
- [x] 6.7 `GET /api/model-assets/:vehicleSlug` (returns asset attribution, license, and procedural/GLB status)

Verification:
- [x] Supertest coverage passes (`apps/server/src/__tests__/catalog-api.test.ts` — 6/6 passed; server total 23/23 passed)
- [x] Unknown resources return correct errors (404 `NOT_FOUND` for unknown slugs; 400 `VALIDATION_ERROR` for invalid query params)

---

## Task 7 — Build React application shell
Dependencies: Task 2, Task 6

- [x] 7.1 Vite + React + TypeScript (`apps/client/vite.config.ts` with vendor/catalog/3D manual chunks)
- [x] 7.2 Routing (`/` experience, `/showroom`, `/catalog`, `/vehicle/:slug`, `/credits`, `*` 404 via `react-router-dom`)
- [x] 7.3 Global typography/layout (`apps/client/src/styles/global.css` + editorial Google Fonts + reduced-motion CSS)
- [x] 7.4 Loading screen (`apps/client/src/components/shell/LoadingScreen.tsx` with catalog progress bar)
- [x] 7.5 Start button (explicit `Start` & `Start with Ambient Audio` unlocking Web Audio strictly on click)
- [x] 7.6 Header disclaimer (`apps/client/src/components/shell/HudHeader.tsx`: verbatim `"Fan project, not linked to the brands."`)
- [x] 7.7 HUD shell (`HudHeader` + `AppShell` with audio/motion toggles, data-source indicator, skip link)
- [x] 7.8 Error/fallback states (`ErrorBoundary`, `NonWebGLFallback`, API-to-snapshot fallback, 51 copied legacy images)

Verification:
- [x] Client tests pass (`apps/client/src/__tests__/shell.test.tsx` — 4/4 passed)
- [x] Production build passes (`npm run build`, `typecheck`, `lint --max-warnings=0`, zero chunk warnings)

---

## Task 8 — Add R3F/Three foundation
Dependencies: Task 7

- [x] 8.1 Canvas root (`apps/client/src/experience/CanvasRoot.tsx`: ACESFilmic tone mapping, adaptive DPR, context-loss recovery)
- [x] 8.2 Environment lighting (`apps/client/src/experience/EnvironmentRig.tsx`: procedural local `<Environment>` + `<Lightformer>` rig)
- [x] 8.3 GLB loader abstraction (`apps/client/src/experience/assets/glb-loader.ts`: `VehicleGlbAssetCache` wrapping `GLTFLoader`)
- [x] 8.4 Model normalization (`normalizeModel()` scaling to 4.65m target length, centered X/Z, grounded on `y = 0`)
- [x] 8.5 Asset cache/preloading (in-flight Promise deduplication, `preload()`, and GPU geometry/material/texture disposal on clear)
- [x] 8.6 Suspense boundaries (`apps/client/src/experience/models/VehicleModelSlot.tsx` + `<ProceduralEV />` PBR fallback)
- [x] 8.7 Non-WebGL fallback (`detectWebGLSupport()` + `<NonWebGLFallback />` + `<ErrorBoundary>`)

Verification:
- [x] One test model renders (`ProceduralEV` + `VehicleModelSlot` mounted in `ExperiencePage` + normalized box verification)
- [x] No duplicate uncontrolled asset loads (`apps/client/src/__tests__/r3f-foundation.test.tsx` — 3/3 passed; client total 7/7 passed)

---

## Task 9 — Add model optimization pipeline
Dependencies: Task 8

- [x] 9.1 Install glTF Transform locally (`@gltf-transform/core`, `@gltf-transform/functions`, `@gltf-transform/extensions`)
- [x] 9.2 Create `optimize-models` script (`scripts/optimize-models.mjs`, `scripts/generate-sample-ev-glb.mjs`, `npm run optimize:models`)
- [x] 9.3 Add texture resizing (max `2048px` texture compression policy with `sharp` WebP resize when available)
- [x] 9.4 Add compression strategy (`dedup + weld + KHR_mesh_quantization + prune`, verified `11,364 B -> 5,908 B`, 48.01% reduction)
- [x] 9.5 Verify optimized output visually & programmatically (`ev-silhouette-sample.opt.glb` parses via Three.js `GLTFLoader` with 8 meshes & normalizes to `4.65m` grounded on `y = 0`)
- [x] 9.6 Record source/creator/license (`data/model-assets-attribution.json` with creator, source, CC0-1.0 license, byte metrics)

Verification:
- [x] Optimized model loads (`apps/client/src/__tests__/glb-pipeline.test.ts` — 2/2 passed)
- [x] Attribution record exists (`data/model-assets-attribution.json`)
- [x] Visual regression is acceptable (all 8 vehicle sub-meshes intact and cleanly grounded after quantization)

---

## Task 10 — Build cinematic hero
Dependencies: Task 8, Task 9

- [x] 10.1 Tunnel geometry (`apps/client/src/experience/scenes/HeroTunnelScene.tsx`: ribbed vaulted cylindrical EV tunnel + raised curbs)
- [x] 10.2 Animated water (`apps/client/src/experience/scenes/WaterSurface.tsx`: custom GLSL animated ripple & Fresnel specular water sheen)
- [x] 10.3 PBR surfaces (wet dark asphalt/basalt tunnel floor, metallic brushed arch ribs, clearcoat EV bodywork)
- [x] 10.4 Emissive fixtures (overhead linear LED vault fixtures + accent curb strips & beacons with `emissiveIntensity > 1.8`, `toneMapped={false}`)
- [x] 10.5 Selective bloom (`apps/client/src/experience/PostEffects.tsx`: `EffectComposer` + `Bloom` `luminanceThreshold={1.08}` + subtle `Vignette`)
- [x] 10.6 Reflection strategy (single-pass `MeshReflectorMaterial` `resolution={512}` on desktop; zero-extra-pass GLSL shader fallback on mobile)
- [x] 10.7 Color grading/tone mapping (`THREE.ACESFilmicToneMapping`, `toneMappingExposure={1.08}`)
- [x] 10.8 Atmospheric depth (depth fog + distant glowing tunnel exit portal)
- [x] 10.9 Responsive quality tiers (`getHeroQualityConfig('high' | 'mobile')` controlling DPR, reflector, bloom, rib geometry)

Verification:
- [x] Desktop scene works (builds cleanly with selective bloom + single-pass reflector; `hero-scene.test.ts` verified)
- [x] Mobile quality tier works (`usePlanarReflector: false`, `enableBloom: false`, reduced ribs & DPR `[1, 1.25]`)
- [x] No severe reflection recursion/performance issue (single-pass reflector only on desktop; disabled on mobile)

---

## Task 11 — Integrate Lenis + GSAP
Dependencies: Task 10

- [x] 11.1 Lenis integration (`apps/client/src/experience/animation/scroll-coordinator.ts`: `Lenis({ autoRaf: false, smoothWheel: true, lerp: 0.09 })`)
- [x] 11.2 ScrollTrigger integration (`gsap.registerPlugin(ScrollTrigger)` + `ScrollTrigger.create({ scrub: true })`)
- [x] 11.3 Single synchronized timing loop (`lenis.on('scroll', ScrollTrigger.update)`, `gsap.ticker.add(t => lenis.raf(t * 1000))`, `gsap.ticker.lagSmoothing(0)`)
- [x] 11.4 Shared normalized progress (`useExperienceScroll.ts`: ref-based 60fps progress `p ∈ [0, 1]` for R3F + synced HUD state)
- [x] 11.5 Scroll cleanup on unmount (`destroy()` removes GSAP ticker callback, kills ScrollTrigger, destroys Lenis, unbinds listeners)
- [x] 11.6 Reduced-motion bypass (skips Lenis completely when `prefers-reduced-motion` is active; reads native scroll progress directly)

Verification:
- [x] No double-RAF behavior (`scroll-coordinator.test.ts` verifies `autoRaf: false`, `hasInternalRaf === false`, single GSAP ticker registration)
- [x] Scroll position and GSAP stay synchronized (`scroll-coordinator.test.ts` — 3/3 passed; client total 14/14 passed)

---

## Task 12 — Implement gear selector and car transitions
Dependencies: Task 11

- [x] 12.1 SVG H pattern (`apps/client/src/components/gear-selector/GearSelector.tsx`: 3 vertical gates + central neutral channel)
- [x] 12.2 Gear nodes 1–6 (accessible radiogroup with 6 buttons aligned to H-gate nodes)
- [x] 12.3 Vehicle-to-slot configuration (`Swap Slot` drawer reassigns any of the 51 verified EVs into gears 1–6)
- [x] 12.4 Active dot path animation (`computeHGateWaypoints()` animates glowing SVG dot through the central neutral channel via GSAP)
- [x] 12.5 Keyboard selection (global `1`–`6` digit shortcuts + ArrowUp/Down/Left/Right navigation inside H-gate)
- [x] 12.6 Touch selection (`touch-action: manipulation` buttons with immediate selection feedback)
- [x] 12.7 Exactly 3 speed streaks (`apps/client/src/components/gear-selector/SpeedStreaks.tsx`: `SPEED_STREAK_COUNT = 3`)
- [x] 12.8 Vehicle-specific streak color (uses `profile.transitionColor` per vehicle)
- [x] 12.9 `scaleX(1) -> scaleX(0)` (with `transformOrigin: 'right center'` and `ease: 'power3.out'`)
- [x] 12.10 Exact `0.08s` stagger (`SPEED_STREAK_STAGGER_SECONDS = 0.08`, delays `0.00s`, `0.08s`, `0.16s`)

Verification:
- [x] All gears reachable (`gear-selector.test.tsx` tests mouse clicks, digit keys `1–6`, and arrow keys)
- [x] Catalog remains scalable past six cars (`Swap Slot 1` verified reassigning `tata-nexon-ev` from all 51 EVs)
- [x] Transition timing test/manual verification passes (`gear-selector.test.tsx` — 3/3 passed; client total 17/17 passed)

---

## Task 13 — Implement speedometer and HUD
Dependencies: Task 11

- [x] 13.1 Needle uses `-120 + p*240` (`apps/client/src/components/speedometer/SpeedometerHud.tsx`: `computeSpeedometer(p)`)
- [x] 13.2 Number uses `Math.round(p*420)` (tabular numeral readout)
- [x] 13.3 `km/h` label (`data-testid="speedometer-unit"`)
- [x] 13.4 Decorative/not actual vehicle-speed semantics (visible `"Scroll pace · decorative"` + explicit ARIA label stating not actual vehicle top speed)
- [x] 13.5 Responsive HUD layout (paired with giant letter-by-letter `LetterRiseTitle.tsx`)

Verification:
- [x] `p=0 => -120deg / 0 km/h` (`speedometer-hud.test.tsx`)
- [x] `p=.5 => 0deg / 210 km/h` (`speedometer-hud.test.tsx`)
- [x] `p=1 => 120deg / 420 km/h` (`speedometer-hud.test.tsx` — 3/3 passed; client total 20/20 passed)

---

## Task 14 — Build detail chapters
Dependencies: Task 11, Task 12

- [x] 14.1 Per-vehicle chapter data (`apps/client/src/experience/chapters/detail-chapters.ts`: `resolveVehicleChapters()` for all 51 EVs)
- [x] 14.2 Camera target per chapter (smooth camera position + lookAt target interpolation per active chapter in `ExperiencePage.tsx`)
- [x] 14.3 One feature/caption per chapter (`apps/client/src/components/chapters/DetailChapterOverlay.tsx`: single active caption card + stepper pills)
- [x] 14.4 Validate copy against actual model (no cross-vehicle caption reuse across featured EVs)
- [x] 14.5 Never use ICE claims for EVs without factual basis (`FORBIDDEN_ICE_PATTERNS` automated check passes across all 51 vehicles)
- [x] 14.6 Rarity → mileage → price ordering (enforced DOM hierarchy `[rarity, mileage, price]`)
- [x] 14.7 Mark illustrative values (explicit `Illustrative` badges + verbatim `"Price, year and mileage are examples."` disclaimer)

Verification:
- [x] No shared incorrect caption leakage (`detail-chapters.test.tsx` verifies unique captions & zero ICE claims across all 51 models)
- [x] Exact specs disclaimer is visible (`detail-chapters.test.tsx` — 3/3 passed; client total 23/23 passed)

---

## Task 15 — Build drive sequence
Dependencies: Task 14

- [x] 15.1 Tunnel departure (`apps/client/src/experience/animation/drive-timeline.ts`: `p ∈ [0.62, 0.72)` chase cam + acceleration toward exit)
- [x] 15.2 Exterior transition (`p ∈ [0.72, 0.80)` sky/fog blend onto coastal causeway)
- [x] 15.3 Top-down sea-road shot (`apps/client/src/experience/scenes/SeaRoadScene.tsx`: elevated crane shot `y >= 18.5m` over causeway & animated ocean)
- [x] 15.4 Dealership approach (`p ∈ [0.90, 0.96)` swoop down to architectural EV dealership pavilion)
- [x] 15.5 Dealership-door endpoint (`p ∈ [0.96, 1.00]` glowing glass pavilion portal doors)
- [x] 15.6 Seamless showroom handoff (`Enter Showroom` CTA + quick-jump stage pills for mobile/keyboard/reduced-motion)

Verification:
- [x] Camera discontinuities are eliminated (`drive-sequence.test.ts` samples 200 continuous steps across `p ∈ [0, 1]` with zero jump spikes)
- [x] Sequence survives resize/mobile fallback (adaptive quality tier, quick-jump stage navigation, client tests 25/25 passed)

---

## Task 16 — Build showroom and spec sheet
Dependencies: Task 15

- [x] 16.1 Turntables (`apps/client/src/experience/scenes/ShowroomScene.tsx`: 6 rotating EV turntables with glowing perimeter rings)
- [x] 16.2 Floating labels (`@react-three/drei` `<Html>` floating callouts above each turntable + accessible DOM floor rail)
- [x] 16.3 Thin connector lines (`.showroom-callout-line` connecting floating callouts vertically to vehicles)
- [x] 16.4 Name/price UI (brand, model name, and example price rendered per turntable & card)
- [x] 16.5 Selection without full reload (syncs `/showroom/:slug` via React Router while showroom remains mounted)
- [x] 16.6 Spec sheet (`apps/client/src/components/showroom/SpecSheetOverlay.tsx` with legacy specs, variants & verbatim disclaimer)
- [x] 16.7 "Back to showroom" (in-place close button + Escape dismissal restoring focus to triggering button)
- [x] 16.8 Browser navigation behavior (supports `/showroom/:slug` deep-linking & browser Back/Forward history)
- [x] 16.9 Model credit visibility (`data-testid="spec-sheet-model-credits"` displaying creator, source, license & attribution)

Verification:
- [x] Selection works keyboard/mouse/touch (`showroom.test.tsx` — 2/2 passed; client total 27/27 passed)
- [x] Back action restores showroom state (`Back to showroom` button & `Escape` key cleanly dismiss overlay without full reload)

---

## Task 17 — Accessibility, resilience and performance
Dependencies: Tasks 10–16

- [x] 17.1 `prefers-reduced-motion` (system media-query sync + HUD toggle; bypasses Lenis, stops CSS/GSAP/water/turntable animations; verified via Chrome `--force-prefers-reduced-motion`)
- [x] 17.2 Reduced-quality mobile scene (`useResponsiveQualityTier` + `getHeroQualityConfig('mobile')` disables reflector & bloom and caps DPR `[1, 1.25]`)
- [x] 17.3 Semantic DOM controls (skip link, landmarks, radiogroup H-gate, modal dialogs, live regions)
- [x] 17.4 Focus handling (`:focus-visible` outlines, automatic focus into `SpecSheetOverlay` + focus restoration on close/Escape)
- [x] 17.5 Contrast audit (`a11y-performance.test.tsx` WCAG 2.1 AA/AAA luminance ratio verification across all core UI pairs)
- [x] 17.6 Canvas-independent critical content (all 51 EVs, disclaimers, gear selector, speedometer, chapters & showroom cards work without WebGL)
- [x] 17.7 Lazy-load secondary GLBs (`React.lazy` 3D canvases + idle-deferred `vehicleGlbCache.preload()` only on WebGL browsers)
- [x] 17.8 DPR/performance adaptation (`CanvasRoot.tsx` `<PerformanceMonitor>` step-down to DPR `1` on decline + responsive resize detection)
- [x] 17.9 Network bundle audit (3D engine chunk `three-engine` only fetched on WebGL `/` & `/showroom`; base app JS `29.76 kB` gzip)
- [x] 17.10 Memory leak audit (`disposeObject3D()` on cloned GLB unmount + `webglcontextlost`/`restored` listener cleanup + GSAP/Lenis teardown)

Verification:
- [x] Keyboard-only critical path passes (`a11y-performance.test.tsx` — Start -> Gear `2` -> Showroom -> Spec Sheet -> Escape)
- [x] Reduced-motion critical path passes (Vitest + Headless Chrome `--force-prefers-reduced-motion` -> `docs/verification-screenshots/reduced-motion-home.png`)
- [x] Mobile smoke test passes (`scripts/browser-smoke-test.mjs` verified Desktop, Showroom Spec Sheet, 51-EV Catalog & Mobile `390x844` in Headless Chrome)

---

## Task 18 — Credits, CI and deployment
Dependencies: all previous tasks

- [x] 18.1 Credits section (`apps/client/src/pages/CreditsPage.tsx`: GLB pipeline table + 51-EV registry + catalog discrepancies)
- [x] 18.2 Every GLB has creator/source/license (`data/model-assets-attribution.json` + `apps/client/src/data/model-assets-attribution.json`, verified in `glb-pipeline.test.ts` & `/credits`)
- [x] 18.3 Client CI (`.github/workflows/ci.yml` builds, typechecks, lints, tests, and verifies GitHub Pages build)
- [x] 18.4 Server CI (`.github/workflows/ci.yml` validates catalog, builds, typechecks, lints, and runs Supertest API suite)
- [x] 18.5 Unit tests (`@top-ev/shared`: 7/7, `@top-ev/client`: 29/29 across 11 suites)
- [x] 18.6 API tests (`@top-ev/server`: 23/23 across 4 suites including full Supertest coverage)
- [x] 18.7 Browser E2E critical flows (`scripts/e2e-critical-flows.mjs` via `npm run test:e2e` — 6/6 live Headless Chrome CDP flows passed)
- [x] 18.8 Production client build (`npm run build:client` verified cleanly)
- [x] 18.9 Production server build (`npm run build:server` verified cleanly + `apps/server/Dockerfile` added)
- [x] 18.10 GitHub Pages Vite base configured (`scripts/build-pages.mjs` + `.github/workflows/deploy-pages.yml` verified with `/Top-EV-Car-Repository-/` & `dist/404.html`)
- [ ] 18.11 Backend deployed separately — **BLOCKER:** Requires user-supplied MongoDB Atlas `MONGODB_URI` and external Node hosting target (Render / Railway / Fly.io / Cloud Run); container & instructions ready in `apps/server/Dockerfile` and `docs/deployment-guide.md`.
- [ ] 18.12 Production CORS configured — **BLOCKER:** Depends on `18.11`; set `CORS_ORIGINS=https://aryananand-25raj.github.io` on the deployed Express host.
- [ ] 18.13 Client API URL configured — **BLOCKER:** Depends on `18.11`; set repository Actions variable `VITE_API_BASE_URL` for `.github/workflows/deploy-pages.yml`.
- [ ] 18.14 End-to-end production smoke test — **BLOCKER:** Depends on `18.11`–`18.13` live deployed URLs (local production build E2E already passed 6/6 via `npm run test:e2e`).

---

## Definition of Done

- [ ] Every task above is checked (`Tasks 0–17` and `18.1–18.10` checked; `18.11–18.14` await user's MongoDB Atlas & Node host credentials)
- [ ] Every verification item is checked (`18.14` live production smoke test awaits `18.11–18.13`)
- [x] No unresolved blocker is hidden (`18.11–18.14` external hosting blockers & local `mongod` absence explicitly documented)
- [x] No unverifiable model license is treated as approved (only original CC0-1.0 sample GLB and MIT procedural PBR geometry bundled; Sketchfab links stored strictly as unbundled reference notes)
- [x] No original brand/model was lost (`21/21` brands, `51/51` models, `51/51` legacy images, and `137/137` legacy files in `legacy-static/` preserved)
- [x] Exact legal/demo disclaimers remain visible (`"Fan project, not linked to the brands."` & `"Price, year and mileage are examples."` verified in unit tests & live Chrome E2E)
