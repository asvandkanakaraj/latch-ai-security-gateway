# LATCH — Verified Testing & Build Report

All test results below reflect actual commands executed directly in `frontend/` on `main` with exit code `0`.

---

## 1. Automated Frontend Test Suite (`npm test`)

Command executed:
```bash
cd frontend
npm test
```

**Observed Result:** `Test Files 9 passed (9)` | `Tests 25 passed (25)` | Exit code `0`.

| Test File | Tests | Verified Coverage |
| --- | --- | --- |
| `src/test/frontendDemo.test.tsx` | 4 | Single `Demo Finance Manager` identity; all 6 demo scenarios; deterministic Trust Score deltas; Canary detection (`POL-CANARY`, `-40` trust); Behavioral Anomaly (`POL-ANOMALY`); wrong/correct Task Password & 5-attempt `LOCKED` state; `localStorage` persistence & `resetDemo()`; strict `$55,000` Cap Block (`POL-007`); unmocked full `<App />` UI flow (Gmail attachment -> Drive canary -> Reset -> Payments Password & Approval -> Cap Block); `axe-core` zero-violation check on `DemoScenariosPanel`, `LatchSecurityApp` (`Trust & Innovations`), and `SecuritySettings`. |
| `src/test/desktopEnvironment.test.tsx` | 3 | Desktop icon single-click select, double-click launch, icon context menu, window minimize/restore/close, Demo Scenarios launcher toggle, and `axe-core` zero-violation audit on `DesktopShell`. |
| `src/test/accessibility.test.tsx` | 4 | Automated `axe-core` audit across `DesktopShell`, `WorkAgentApp`, `LatchSecurityApp`, `DriveApp`, `DatabaseApp`, `BrowserApp`, and `SettingsApp` (`0` violations). |
| `src/test/latchApps.test.tsx` | 4 | 8-app registry uniqueness; Work Agent `ALLOW`/`BLOCK`/`REQUIRE_APPROVAL`; LATCH Security Overview, Live Monitor Investigation Drawer (`Escape` close), Read-Only Security Agent, Approvals; Settings navigation & role gating. |
| `src/test/settingsApp.test.tsx` | 4 | All 6 OS Settings sections, live search & clear/empty states, theme/accent/density toggles, and `axe-core` zero-violation check across all 6 sections. |
| `src/test/e2eWorkflow.test.tsx` | 2 | Malicious Supplier Workflow `ALLOW`/`BLOCK`/`Waiting for approval` rendering and error handling. |
| `src/test/browserApp.test.tsx` | 2 | Controlled sandbox bookmarks, prompt-injection warnings, SSRF blocks, accessible tabs, and Web Preview navigation/history. |
| `src/test/driveApp.test.tsx` | 1 | Drive gateway `ALLOW` / `BLOCK` enforcement and content protection. |
| `src/test/databaseApp.test.tsx` | 1 | Database table navigation, keyboard row inspection, redacted fields, and `BLOCK` cards. |

---

## 2. TypeScript & Production Build (`npm run build`)

Command executed:
```bash
cd frontend
npm run build   # runs: tsc -b && vite build
```

**Observed Result:** Exit code `0`, `built in 3.54s`, **0 TypeScript errors**, **0 large-chunk warnings**.

### Performance Optimization (Before vs. After)

| Metric | Before Optimization | After Optimization (`React.lazy` + `manualChunks`) |
| --- | --- | --- |
| Main entry JS chunk (`index-*.js`) | `645.39 kB` (`174.05 kB` gzip) | **`394.11 kB`** (`110.84 kB` gzip) |
| Vite `> 500 kB` chunk warning | Present | **Eliminated** |
| Desktop Apps loading | All 8 eagerly bundled | **Lazy-loaded per window** (`13.21 kB` – `43.32 kB` each) |
| Background polling (`LatchSecurityApp`) | 10s `setInterval` active | **Removed** (pure reactive `subscribeDemoState`) |

---

## 3. Manual / Live Browser Verification Status
- Automated Chrome DevTools MCP verification was attempted against `http://127.0.0.1:5173`, but Chrome remote debugging was not enabled on the host (`DevToolsActivePort` ENOENT). All interactive cross-app flows were verified programmatically via the unmocked full `<App />` integration test in `frontendDemo.test.tsx`.
