---
phase: 2
slug: persistent-add-list-workflow
status: draft
nyquist_compliant: true
wave_0_complete: false
created: 2026-06-19
---

# Phase 2 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | node:test + node:assert/strict |
| **Config file** | none — native Node test runner |
| **Quick run command** | `node --test test/phase2-persistence.test.js` |
| **Full suite command** | `node --test test/phase1-cli.test.js test/phase2-persistence.test.js` |
| **Estimated runtime** | ~8 seconds |

---

## Sampling Rate

- **After every task commit:** Run `node --test test/phase2-persistence.test.js`
- **After every plan wave:** Run `node --test test/phase1-cli.test.js test/phase2-persistence.test.js`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 8 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 2-01-01 | 01 | 1 | CMD-01 / CMD-02 / DATA-01 | T-02-01 / T-02-02 | Real-process add→list smoke cases prove persisted storage across reruns | smoke | `node --test test/phase2-persistence.test.js` | ❌ W0 | ⬜ pending |
| 2-01-02 | 01 | 1 | CMD-01 / CMD-02 / DATA-01 | T-02-03 / T-02-04 | The CLI persists `{ id, title, done, createdAt, updatedAt }` under `{ nextId, items }` and lists stable IDs with done status | smoke + integration | `node --test test/phase1-cli.test.js test/phase2-persistence.test.js` | ❌ W0 | ⬜ pending |
| 2-02-01 | 02 | 2 | CMD-01 / DATA-01 | T-02-05 / T-02-06 | Regression tests lock trim/reject-empty/duplicate handling and monotonic IDs | smoke | `node --test test/phase2-persistence.test.js` | ❌ W0 | ⬜ pending |
| 2-02-02 | 02 | 2 | CMD-01 / CMD-02 / DATA-01 | T-02-07 / T-02-08 | Final implementation keeps duplicates valid, preserves inner spacing, and leaves rejected adds without storage changes | smoke + integration | `node --test test/phase1-cli.test.js test/phase2-persistence.test.js` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `test/phase2-persistence.test.js` — add real-process persistence coverage and trim/duplicate regression cases
- [ ] `package.json` — ensure the default test script runs both Phase 1 and Phase 2 suites

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| `todo add "buy milk"` prints a short confirmation with the new stable ID | CMD-01 | Quick CLI sanity check for the user-facing add flow | Run `node bin/todo.js add "buy milk"` in a clean workspace and confirm the output includes the new numeric ID |
| A later `todo list` shows persisted items with visible IDs and done status | CMD-02 / DATA-01 | Confirms user-facing formatting on the real entrypoint | Run `node bin/todo.js list` after one or more adds and confirm IDs remain stable across reruns |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 8s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
