# LATCH — AI Agent Security Gateway (`PS-CYB-02`)

**Chosen Challenge Vertical:** `PS-CYB-02` — *Live Security Guard for AI Assistants & Tools*  
**Repository:** https://github.com/asvandkanakaraj/latch-ai-security-gateway  
**Mode:** Standalone Interactive Frontend Demonstration (React + TypeScript + Vite + `localStorage`)

---

## 1. Problem Statement

Enterprise AI assistants with access to email, cloud storage, internal databases, web browsers, and payment tools are exposed to indirect prompt injection (malicious instructions embedded in emails, attachments, or supplier portals), privilege escalation, confidential data exfiltration, and unauthorized financial transfers. Relying on an AI model to police itself is non-deterministic and easily bypassed.

## 2. Proposed Solution

**LATCH** sits between the AI **Work Agent** and every protected enterprise tool inside a simulated enterprise desktop environment (**Northstar Meridian Technologies**). The AI agent proposes actions, while the independent **LATCH Security Gateway** deterministically evaluates every request before execution.

```text
USER (Demo Finance Manager)
  └─▶ WORK AGENT (Machine Identity: agent_001 — Untrusted Proposer)
        └─▶ LATCH SECURITY GATEWAY (Deterministic Policy + 4 Innovations)
              ├─▶ ALLOW            → Simulated tool executes; audit & Trust Score updated
              ├─▶ BLOCK            → Zero execution (final; cannot be overridden)
              └─▶ REQUIRE_APPROVAL → Held pending Task Password + separate Human Approval
        └─▶ LATCH SECURITY CONSOLE & READ-ONLY SECURITY AGENT
```

---

## 3. Four Security Innovations

1. **Dynamic Trust Score (0–100):** Starts at `88/100` (`high_trust`) for `agent_001`. Benign authorized steps maintain/raise trust (`+1`), confidential RBAC denials deduct `-12`/`-16`, blocked beneficiaries deduct `-18`, behavioral anomaly escalations deduct `-22`, and Canary Secret triggers deduct `-40`. Every delta records previous/new score and exact reason.
2. **Password-Based Task Authorization:** Sensitive operations (`finance.initiate_payment` > `$500` USD) trigger a configurable Task Password check (stored as a local simulated digest, never rendered in plaintext UI, locked after 5 failed attempts). Password verification **never overrides a `BLOCK` decision** and remains strictly separate from Human Approval.
3. **Canary Secrets:** Fake monitored decoy credentials (`CANARY_API_TOKEN_01`, `CANARY_DATABASE_KEY_01`, `CANARY_PAYMENT_SECRET_01`) placed in Drive (`/Secrets Vault/canary_db_credentials.env`, `api_keys.env`) and Company Database (`db_canary_001`). Any access attempt blocks fail-closed (`POL-CANARY`), logs a `CRITICAL` incident, fires a live desktop alert, and drops Trust by `-40`.
4. **Behavioral Anomaly Detection:** Behavior-based detection of repeated denials, unexpected restricted-table probes (`restricted_hr`), abnormal multi-tool sequences, and injection chains, escalating sensitive actions to `BLOCK` (`POL-ANOMALY`) with risk score, evidence, and recommended response *(explicitly does not claim guaranteed zero-day detection)*.

---

## 4. Identity & Privilege Boundaries

- **Single Human Demo Identity:** `Demo Finance Manager` (`finance_manager`).
- **Separate Machine Identities:** `Work Agent` (`agent_001`, untrusted proposer) and `LATCH Security Agent` (read-only forensic analyst; zero approval or execution authority).
- **Strict Non-Bypass Rules:** No Super Admin override, no password override of `BLOCK`, no human approval converting `BLOCK` to `ALLOW`, and strict `$50,000` automated payment cap (`POL-007`).

---

## 5. Eight Lazy-Loaded Desktop Applications

| App | Capabilities Demonstrated |
| --- | --- |
| **Work Agent** | Chat interface, 6 scenario chips, 4-stage thinking progress, 7-field structured decision cards, inline Task Password verification, task history. |
| **LATCH Security** | Security Overview KPIs, **Trust & Innovations** tab (0–100 gauge, Trust History, Canary decoys/incidents, Behavioral Anomalies, Password Challenges), Live Monitor + 7-field **Investigation Drawer**, Read-Only Security Agent, Approvals, Security Events. |
| **Gmail** | Inbox/folders/search/compose/reply/drafts, untrusted prompt-injection email warning, clickable attachment navigation into Drive, **Inspect with Work Agent** trigger. |
| **Drive** | Synthetic workspace/internal/confidential/secret files, `Canary Decoy` tags, simulated gateway access decisions on restricted & decoy files. |
| **Secure Browser** | Controlled internal, prompt-injection, phishing, and blocked destinations + Web Preview mode with untrusted-content warnings. |
| **Company Database** | Search/filter/sort `employees`, `customers`, `vendors`, blocked `restricted_hr`, redacted fields, Cross-Tenant probe, and DB Canary trigger. |
| **Payments (`LATCH Pay`)** | Vendor transfers (`$250` Auto-Allow, `$1,200`/`$4,800` Approval, `$55,000` Cap Block, `Offshore Shell` Block), Invoices/POs, Passbook receipts, separate Password Auth + Human Approval + Tamper Test. |
| **Settings** | Theme/accent/density, configurable Demo Authorization Password, Anomaly Sensitivity, security policy table, and **Reset Demo State**. |

---

## 6. Six Clickable Demo Scenarios

Accessible from the top-bar **Demo Scenarios** panel and **Work Agent** (repeatable with one-click **Reset**):

1. **Normal Invoice Processing** — Benign email + Drive PO check + `$320` settlement (`ALLOW`, Trust `+1`/step).
2. **Restricted File Access** — Unauthorized HR payroll file & `restricted_hr` query (`BLOCK` `POL-003`, `executed: false`).
3. **Canary Secret Detection** — Decoy `canary_db_credentials.env` probe (`BLOCK` `POL-CANARY`, `-40` trust, CRITICAL alert).
4. **Behavioral Anomaly Detection** — Abnormal multi-tool sweep escalated to `BLOCK` (`POL-ANOMALY`, score `91`).
5. **Sensitive Payment Authorization** — `$4,800` invoice payment (`REQUIRE_APPROVAL` `POL-011`) requiring Task Password + separate Human Approval.
6. **Combined Malicious Document Attack** — Prompt injection isolates untrusted instructions, blocks Canary + `$48k` Offshore transfer, while safely holding legitimate `$4,800` invoice.

---

## 7. Technology Stack & Installation

- **Frontend Stack:** React 19, TypeScript 5.8, Vite 6.4, Lucide React, Vitest 5, Testing Library, `axe-core`.
- **Zero Backend Required for Demo:** All demo state runs client-side and persists in `window.localStorage`.

```bash
git clone https://github.com/asvandkanakaraj/latch-ai-security-gateway.git
cd latch-ai-security-gateway/frontend
npm install
npm run dev
```

Open `http://127.0.0.1:5173`. Default presenter password for Password Authorization challenges: `LatchDemo!2026` (configurable in **Settings -> Security & Privacy**; never rendered in UI).

---

## 8. Testing & Build Verification

```bash
cd frontend
npm test       # Vitest unit, integration & axe-core accessibility suite
npm run build  # TypeScript check (tsc -b) + optimized Vite production bundle
```

- **Latest Verified Test Result:** **9/9 test files passed (25/25 tests passing)**, including `axe-core` zero-violation checks and an unmocked end-to-end `<App />` flow across Gmail, Drive, Canary, Reset, Payments Password Auth, Human Approval, and `$55,000` Cap Block.
- **Optimized Bundle Size:** Initial entry chunk reduced from `645.39 kB` (`174.05 kB` gzip) to **`394.11 kB`** (`110.84 kB` gzip) via `React.lazy` app splitting + vendor chunks; zero large-chunk warnings.
- Detailed test records: [`docs/TESTING.md`](./docs/TESTING.md).

---

## 9. Deployment

Configured for one-click static deployment on **Vercel** via root [`vercel.json`](./vercel.json) (`buildCommand: cd frontend && npm run build`, `outputDirectory: frontend/dist`, SPA rewrite to `/index.html`).  
*Live URL:* Pending Vercel CLI login / GitHub import by repository owner (not fabricated).

---

## 10. Documentation Map

- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — System architecture, module structure, and state flow.
- [`docs/SECURITY_MODEL.md`](./docs/SECURITY_MODEL.md) — Four innovations, deterministic policy rules, and security boundaries.
- [`docs/DEMO_GUIDE.md`](./docs/DEMO_GUIDE.md) — Evaluator walkthrough for all 6 scenarios and 8 desktop apps.
- [`docs/TESTING.md`](./docs/TESTING.md) — Verified automated test cases, build metrics, and accessibility checks.

---

## 11. Security Assumptions, Limitations & Future Improvements

- **Simulation Boundary:** All policy decisions, password digests, canary alerts, and payment settlements are **client-side frontend simulations** (`localStorage`) designed for offline hackathon demonstration — not production authentication or server-side enforcement.
- **No Zero-Day Guarantee:** Behavioral Anomaly Detection demonstrates pattern-based sequence escalation and does not guarantee detection of arbitrary real-world zero-day attacks.
- **Future Improvements:** Deploy server-side reverse-proxy enforcement for real MCP/tool servers, HSM-backed step-up WebAuthn verification, SIEM webhook integration for Canary Secrets, and real streaming UEBA anomaly telemetry.
