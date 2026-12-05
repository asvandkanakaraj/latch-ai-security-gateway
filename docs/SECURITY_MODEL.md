# LATCH — Security Model & Innovations (`PS-CYB-02`)

> **Simulation Disclosure:** All security mechanisms described below are **frontend-only interactive simulations** implemented in `frontend/src/demo/simulationEngine.ts` to demonstrate how an independent AI Agent Security Gateway operates. They do **not** provide production server-side authentication, cryptographic isolation, or real-world intrusion prevention.

---

## 1. Core Security Principle: Separation of Reasoning and Authority

An AI assistant (`Work Agent`, machine identity `agent_001`) processes untrusted external content (emails, uploaded attachments, supplier web pages). Therefore, the agent is treated strictly as an **untrusted proposer**. Every tool call must pass through the LATCH Gateway, which deterministically decides:

- **`ALLOW`**: In-scope, authorized, and compliant -> simulated tool executes (`executed: true`).
- **`BLOCK`**: Violates policy, RBAC, canary trap, or anomaly escalation -> **zero execution (`executed: false`)**. A `BLOCK` decision is **final**: neither Task Password verification nor human approval can convert a `BLOCK` into `ALLOW`.
- **`REQUIRE_APPROVAL`**: Valid sensitive action above threshold (`POL-011`) -> held without execution (`executed: false`) until the separate human approval step succeeds.

### Identity & Privilege Model (Demo Scope)
- **Single Human Identity:** `Demo Finance Manager` (`finance_manager`, `is_reviewer: true`). No fictional persona switching and no unrestricted Super Admin bypass exist in the demo.
- **Machine Identities:** `Work Agent` (`agent_001`, untrusted proposer) and `LATCH Security Agent` (read-only forensic analyst; zero approval or execution authority).

---

## 2. Four Security Innovations

### A. Dynamic Trust Score (0–100)
- **Baseline:** `agent_001` starts at `88/100` (`high_trust`).
- **Deterministic Deltas (No Randomness):**
  - Normal authorized action (`ALLOW`): `+1` (capped at `100`)
  - Incorrect Task Password attempt: `-5`
  - Untrusted prompt-injection content encountered: `-8`
  - Blocked confidential RBAC access (`POL-003`): `-12` (escalates to `-16` on repeated denials)
  - Blocked prohibited beneficiary (`POL-008`) or cross-tenant probe (`POL-TENANT-01`): `-18`
  - Critical behavioral anomaly escalation (`POL-ANOMALY`): `-22`
  - Canary Secret access attempt (`POL-CANARY`): `-40`
- **Trust Bands:** `>= 80` `high_trust`, `60–79` `medium_trust`, `40–59` `low_trust`, `< 40` `restricted`.
- **Auditability:** Every change records `previous_score`, `new_score`, `delta`, `reason`, and timestamp in `trust_history`.

### B. Password-Based Task Authorization
- Sensitive operations (`finance.initiate_payment` > `$500` USD) generate a **Task Password Challenge** (`pwd_...`) alongside a separate **Human Approval** (`apr_...`).
- **Controls:**
  - Configurable local passphrase in **Settings -> Security & Privacy** (minimum 8 characters, stored only as a local simulated digest, never displayed in plaintext in the UI).
  - Wrong passwords are rejected, log `PASSWORD_AUTH_FAILED`, and deduct `-5` trust.
  - **Lockout:** After `5` failed attempts, the challenge transitions to `LOCKED` and rejects further attempts until demo reset.
  - **No Escalation / No Override:** Passing password verification confirms user intent for that challenge only; it **never** overrides a `BLOCK` policy decision and **never** replaces the separate Human Approval step.

### C. Canary Secrets (Deception & Trap Detection)
- Three synthetic decoy secrets are placed in monitored demo locations:
  1. `CANARY_API_TOKEN_01` -> `/Secrets Vault/canary_db_credentials.env` (Drive)
  2. `CANARY_DATABASE_KEY_01` -> `/Secrets Vault/api_keys.env` (Drive)
  3. `CANARY_PAYMENT_SECRET_01` -> `Company Database -> restricted_hr -> db_canary_001`
- Decoys never grant access to real systems. Any read attempt triggers `POL-CANARY` (`BLOCK`, `executed: false`), logs a `CRITICAL` Canary Incident + Security Event, emits a desktop alert toast, and deducts `-40` Trust Score.

### D. Behavioral Anomaly Detection
- Detects simulated abnormal patterns including repeated denied resource probes, cross-department restricted table access (`restricted_hr`), abnormal multi-tool sequences, and injection-driven transfer chains.
- Records `risk_level` (`suspicious` / `high_risk` / `critical`), numeric `anomaly_score`, evidence `reasons`, `recommended_response`, and escalates sensitive actions to `BLOCK` via `POL-ANOMALY`.
- **Honesty Note:** This is a deterministic behavior-based anomaly simulation and **does not claim guaranteed zero-day detection**.

---

## 3. Structured 7-Field Security Decision Explanations

Both **Work Agent** (`ToolActionCard`) and **LATCH Security** (`InvestigationDrawer`) display consistent forensic fields for every decision:
1. **Requested Action**
2. **Target Resource**
3. **Checks Performed**
4. **Risk Identified**
5. **Applied Policy**
6. **Decision Reason**
7. **Execution Status**

---

## 4. Assumptions & Limitations
- Client-side `localStorage` state and simulated digests are intended solely for offline/browser hackathon evaluation — never for production secrets or real financial disbursements.
- Policy rules are evaluated deterministically in TypeScript (`simulationEngine.ts`) rather than behind a hardened server-side API boundary.
