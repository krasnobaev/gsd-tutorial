---
phase: 1
slug: command-surface-storage-bootstrap
status: draft
nyquist_compliant: true
wave_0_complete: false
created: 2026-06-19
---

# Phase 1 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | node:test + node:assert/strict |
| **Config file** | none — native Node test runner |
| **Quick run command** | `node --test test/phase1-cli.test.js --test-name-pattern "(help|unknown|missing|bootstrap|empty list|no bootstrap)"` |
| **Full suite command** | `node --test test/phase1-cli.test.js` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Run `node --test test/phase1-cli.test.js --test-name-pattern "(help|unknown|missing|bootstrap|empty list|no bootstrap)"`
- **After every plan wave:** Run `node --test test/phase1-cli.test.js`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 5 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 1-01-01 | 01 | 1 | UX-01 | T-01-01 / T-01-02 | Unknown commands and missing args stay side-effect free and flush full/targeted help correctly | smoke | `node --test test/phase1-cli.test.js --test-name-pattern "(help|unknown|missing)"` | ❌ W0 | ⬜ pending |
| 1-01-02 | 01 | 1 | UX-01 | T-01-01 / T-01-02 | The implemented CLI preserves command order, one-command-per-line help formatting, short descriptions, and correct exit codes | smoke | `node --test test/phase1-cli.test.js --test-name-pattern "(help|unknown|missing)"` | ❌ W0 | ⬜ pending |
| 1-02-01 | 02 | 2 | DATA-02 | T-01-04 / T-01-05 / T-01-06 | Only valid `list` bootstraps `data/todos.json`; invalid input never creates storage | smoke + filesystem | `node --test test/phase1-cli.test.js --test-name-pattern "(bootstrap|empty list|no bootstrap)"` | ❌ W0 | ⬜ pending |
| 1-02-02 | 02 | 2 | DATA-02 | T-01-04 / T-01-05 / T-01-06 | The implemented bootstrap path creates `data/` and `data/todos.json` silently, uses the deterministic path resolver, and keeps the workspace clean after smoke tests | smoke + filesystem | `node --test test/phase1-cli.test.js --test-name-pattern "(bootstrap|empty list|no bootstrap)"` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `test/phase1-cli.test.js` — native smoke coverage for UX-01 and DATA-02
- [ ] `package.json` — native test script and CommonJS CLI metadata

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| `todo` prints full help successfully | UX-01 | Quick terminal sanity check for bin wiring | Run `node bin/todo.js` and confirm full help output with exit code 0 |
| Fresh `todo list` silently bootstraps storage | DATA-02 | Confirms real path creation outside the test seam | Remove `data/`, run `node bin/todo.js list`, confirm `data/todos.json` exists and output mentions `todo add` |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 5s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
