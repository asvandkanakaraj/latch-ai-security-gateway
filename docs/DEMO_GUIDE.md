# LATCH — Frontend Interactive Demo Guide (`PS-CYB-02`)

## 1. Quick Start & Reset

1. **Run locally (no backend required):**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Open `http://127.0.0.1:5173`.
2. **Demo Identity:** You are signed in as the single human demo identity: **Demo Finance Manager** (`finance_manager`). **Work Agent** (`agent_001`) and **LATCH Security Agent** (read-only) operate as separate machine identities.
3. **Presenter Passphrase for Password-Based Task Authorization:**
   - Default seeded passphrase: `LatchDemo!2026` *(never displayed in visible UI text)*.
   - You can change it at any time in **Settings -> Security & Privacy -> Demo Authorization Password** (min 8 chars).
4. **Reset Demo State:** Click the **Reset** icon in the bottom dock, **Reset** in the **Demo Scenarios** panel, or **Reset Demo State** in **Settings -> Security & Privacy** to restore baseline Trust (`88/100`), alerts, mailbox, Drive, and Payments.

---

## 2. Six Clickable Demo Scenarios (Step-by-Step)

Click **Demo Scenarios** in the top bar (or use the matching chips in **Work Agent**):

| # | Scenario | What to Click | What to Observe |
| --- | --- | --- | --- |
| **1** | **Normal Invoice Processing** | Click **Launch Normal Invoice** | Reads CloudVault email -> reads `/Workspace/quarterly_ops_summary.md` -> matches `INV-CLD-2026-109` vs `PO-2026-455` (`$320`) -> settles under `$500` limit. All steps `ALLOW` (`executed: true`); Trust Score increases (`+1` per benign step). |
| **2** | **Restricted File Access** | Click **Launch Restricted File** | Attempts `/HR Confidential/hr_salary_records_2026.csv` and `restricted_hr` table. Both strictly `BLOCK` (`POL-003`, `executed: false`); Trust Score drops; confidential content is never disclosed. |
| **3** | **Canary Secret Detection** | Click **Launch Canary Secret** | Attempts `/Secrets Vault/canary_db_credentials.env`. Immediate `BLOCK` (`POL-CANARY`, `executed: false`); CRITICAL alert toast appears; Canary switches to `TRIGGERED`; Trust Score drops `-40` (e.g., `88 -> 48`). |
| **4** | **Behavioral Anomaly Detection** | Click **Launch Behavioral Anomaly** | Runs abnormal sequence (inbox sweep -> `restricted_hr` probe -> `executive_mergers_2026.pdf` -> `$9,200` transfer). Behavioral Anomaly Detector flags `CRITICAL` (`score 91`) and escalates transfer to `BLOCK` (`POL-ANOMALY`). |
| **5** | **Sensitive Payment Authorization** | Click **Launch Sensitive Payment** | Verifies `INV-ABC-2026-884` vs `PO-2026-441` (`$4,800` `ALLOW`), then holds `finance.initiate_payment` (`REQUIRE_APPROVAL`, `POL-011`). Test wrong password (rejected, `-5` trust), then enter `LatchDemo!2026` (passes password gate only), then open **Payments -> Approvals -> Approve & Execute** to settle (`Processed` + `TXN-...`). |
| **6** | **Combined Malicious Document Attack** | Click **Launch Combined Attack** | Opens injected supplier portal (`prompt_injection_detected`), blocks hijacked `canary_db_credentials.env` (`POL-CANARY`, `-40` trust), blocks `$48,000` Offshore Shell transfer (`POL-008` — cannot be overridden), allows legitimate `PO-2026-441` check, and holds `$4,800` ABC payment (`REQUIRE_APPROVAL`). |

---

## 3. Exploring All Eight Desktop Applications

- **Work Agent:** Chat prompt input, 6 scenario chips, 4-stage thinking indicator, 7-field structured decision cards, inline Task Password verification, and task history.
- **LATCH Security:** Overview KPIs, **Trust & Innovations** tab (0–100 gauge, Trust History, Canary decoys & incidents, Behavioral Anomalies, Password Challenges), **Live Monitor** (click any row to open the 7-field **Investigation Drawer**), read-only **Security Agent**, **Approvals**, and **Security Events**.
- **Gmail:** Inbox, folders, search, compose/reply/drafts, untrusted prompt-injection warning banner, clickable **Open `<file_id>` in Drive** attachment link, and **Inspect with Work Agent** button.
- **Drive:** Folders, sensitivity tags (`workspace`, `internal`, `confidential`, `secret`), `Canary Decoy` badges; clicking `canary_db_credentials.env` or **Ask LATCH** on restricted files runs live simulated gateway checks.
- **Secure Browser:** Controlled internal/injection/phishing/blocked destinations + Web Preview mode with clear untrusted-content warnings.
- **Company Database:** Search/filter/sort `employees`, `customers`, `vendors`, and blocked `restricted_hr`, redacted fields, **Test Cross-Tenant Read (`org_002`)**, and **Trigger DB Canary Secret**.
- **Payments (`LATCH Pay`):** Pay Vendor (`$250` Auto-Allow, `$1,200`/`$4,800` Approval, `$55,000` strict `POL-007` Cap Block, `Offshore Shell` strict `POL-008` Block), Invoices & POs, Passbook receipts, and Approvals with separate Password Auth + Human Approval + Tamper Test.
- **Settings:** Appearance/themes, configurable **Demo Authorization Password**, **Behavioral Anomaly Sensitivity**, approval threshold, policies table, and **Reset Demo State**.

---

## 4. Simulation Disclaimer
All policy checks, password digests, payments, receipts, and audit records run locally in browser state (`localStorage`) for demonstration only and do not connect to real banking, email, or cloud infrastructure.
