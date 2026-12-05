# LATCH — System Architecture (`PS-CYB-02`)

> **Important Scope Note:** The evaluator-facing LATCH product is a **standalone frontend-only interactive demonstration** built with React, TypeScript, and Vite. All policy evaluations, trust scores, canary triggers, behavioral anomaly records, approvals, and audit trails are simulated deterministically client-side and persisted in `window.localStorage` (`latch_frontend_demo_state_v1`). No external backend, database, or LLM API is required to run the demo.

---

## 1. High-Level Security Workflow

```text
USER (Demo Finance Manager)
   │
   ▼
WORK AGENT (Machine Identity: agent_001 — Untrusted Proposer)
   │  Proposes structured tool calls (email, files, database, browser, finance)
   ▼
LATCH SECURITY GATEWAY (frontend/src/demo/simulationEngine.ts)
   │  1. Canary Secret Trap Check (POL-CANARY)
   │  2. Deterministic Policy & RBAC Evaluation (POL-003, POL-005, POL-007, POL-008, POL-011, POL-012)
   │  3. Behavioral Anomaly Detection & Sequence Escalation (POL-ANOMALY)
   │  4. Dynamic Trust Score Calculation (0–100 + Trust History)
   │  5. Dual-Gate Separation (Task Password Auth vs. Separate Human Approval)
   ▼
POLICY DECISION
   ├── ALLOW            → Simulated tool executes; audit & trust updated
   ├── BLOCK            → Zero execution; immutable policy block (no password/approval override)
   └── REQUIRE_APPROVAL → Zero execution until separate Demo Finance Manager approval succeeds
   │
   ▼
LATCH SECURITY CONSOLE & READ-ONLY SECURITY AGENT
   Inspects audit timeline, trust history, canary incidents, anomalies & approvals
```

---

## 2. Frontend Module Structure

| Module | Path | Responsibility |
| --- | --- | --- |
| **Desktop OS Shell** | `frontend/src/desktop/` | Atmospheric wallpaper, draggable icon grid, window manager (`WindowManagerContext`), lazy-loaded `WindowFrame`, top bar with live Trust pill, bottom dock, and collapsible **Demo Scenarios** launcher (`DemoScenariosPanel`). |
| **Client Simulation Engine** | `frontend/src/demo/simulationEngine.ts` | Single source of truth for simulated gateway policy evaluation, Trust Score math, Canary Secret detection, Behavioral Anomaly logging, Password Auth verification, Approvals, and `localStorage` persistence. |
| **Synthetic Demo State** | `frontend/src/demo/mockData.ts` | Initial baseline state (`version: 3`) with one human demo identity (**Demo Finance Manager**), bound machine identity (`agent_001`), 6 clickable scenarios, 7 emails, 9 Drive files (incl. 2 Canary decoys), DB records (incl. 1 DB Canary), invoices, POs, and browser pages. |
| **Structured Explanations** | `frontend/src/demo/decisionExplain.ts` | Shared formatter producing the consistent 7-field security decision breakdown (`Requested Action`, `Target Resource`, `Checks Performed`, `Risk Identified`, `Applied Policy`, `Decision Reason`, `Execution Status`) in both Work Agent and LATCH Security. |
| **API Facade** | `frontend/src/services/api.ts`, `frontend/src/apps/payments/paymentsApi.ts` | Thin async adapters delegating directly to `simulationEngine` with zero network dependencies. |
| **Session & Reactivity** | `frontend/src/shared/context/SessionContext.tsx` | Subscribes to `subscribeDemoState()` so any action in one app immediately refreshes Trust Score, alerts, and open windows without background polling. |
| **8 Lazy-Loaded Desktop Apps** | `frontend/src/apps/*` | `work-agent`, `latch-security`, `gmail`, `drive`, `browser`, `database`, `payments`, and `settings` — code-split via `React.lazy` in `appRegistry.ts`. |

---

## 3. State Flow & Cross-App Navigation

1. **Reactive Persistence:** Every gateway decision, email action, payment approval, or settings change updates `memoryState`, writes JSON to `window.localStorage` (`latch_frontend_demo_state_v1`), and notifies all subscribers via `subscribeDemoState()`.
2. **Cross-App Navigation Bus:** `navigateToDemoTarget()` + `consumePendingNavigation()` coordinate multi-app flows (for example, clicking an email attachment in Gmail opens Drive directly to that file; clicking **Inspect with Work Agent** in Gmail opens Work Agent and triggers the workflow).
3. **Live Desktop Alert Toast:** Critical Canary Secret and High/Critical Behavioral Anomaly detections emit `DemoToastAlert` notifications rendered at the top of `DesktopShell` with a one-click **Inspect** link to LATCH Security.
4. **Clean Demo Reset:** `simulationEngine.resetDemo()` replaces state with `createInitialDemoState()` (Trust Score `88/100`, 0 canary incidents, 0 anomalies, fresh seeded approvals/mailbox).
