# MondolNet (`MN`) — Repository & Agent Boundaries

> **Portfolio Prototype Notice:** MondolNet (`MN`) is a public, interactive portfolio prototype of a unified ISP & Fiber Operations Command Center hosted on GitHub Pages. All operational data, personas, network addresses, and financial records in this repository are **100% synthetic**.

---

## Non-Negotiable Human & Safety Boundaries

1. **Zero Real Data / Strict Synthetic Privacy Wall:**
   This is a PUBLIC portfolio demo. NEVER include real customer names, real phone numbers, real village PII, real staff/family names, real public/private network IPs (`103.106.x.x`, `10.100.x.x`), real upstream provider credentials, or real financials. Use 100% synthetic placeholder data only (RFC-5737 test IPs `192.0.2.x` / `198.51.100.x`, masked phone numbers `01700-000xxx`, synthetic villages, and synthetic personas).

2. **Field Tech Read-Only Boundary:**
   The Field Tech role is strictly read-only on all network/OLT hardware. Never expose OLT admin write controls, reboot buttons, VLAN/config editors, or ONU provisioning actions in the Field Tech view.

3. **Main OLT Warranty Wall:**
   Automated writes to the Main OLT (`FD1304E-B1` class) are strictly blocked; optical telemetry and triage are read-only/supervised.

4. **Admin Approval Gate:**
   No Owner financial entry, cross-check diff, Master Sheet mirror sync, or portal/hardware action applies to live state until approved in the Admin Approval Inbox.

5. **90/10 Zero-Token Resilience:**
   ~90% of the app runs deterministically with zero AI tokens; toggling `"AI Quota = 0 (Offline Core)"` must keep all dashboards, filters, direct messaging, and approvals 100% functional.

---

## Disjoint Parallel Boundaries (Step 2 Builders)

- **Builder A** owns:
  - `src/components/shell/**`
  - `src/views/admin/**`
- **Builder B** owns:
  - `src/views/owner/**`
  - `src/views/field/**`
- **Locked Shared Contracts (on `main` — do NOT break in parallel branches):**
  - `src/types/**`
  - `src/data/**`
  - `src/store/**`
  - `src/i18n/**`
  - `design-system/mondolnet/**`

## Design System Source of Truth

- Base rules: `design-system/mondolnet/MASTER.md`
- Dark NOC Console override: `design-system/mondolnet/pages/admin-console.md`
- Daylight Field & Owner Mobile override: `design-system/mondolnet/pages/field-mobile.md`
- Bilingual typography (`EN` + `বাংলা`): `Fira Sans`, `Noto Sans Bengali`, `Hind Siliguri`, and `Fira Code` (tabular numbers for BDT, dBm, ONU IDs, and RFC-5737 IPs).
