---
phase: 3
slug: reliable-completion-by-stable-id
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-06-19
---

# Phase 3 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Node native test runner (`node:test`) with `node:assert/strict` |
| **Config file** | none |
| **Quick run command** | `node --test test/phase3-completion.test.js` |
| **Full suite command** | `npm test` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Run `node --test test/phase3-completion.test.js`
- **After every plan wave:** Run `npm test`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 5 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 3-01-01 | 01 | 1 | CMD-03 | T-03-01 / T-03-02 | Successful `todo done <id>` flips only the targeted record to done, preserves stable ID/title/createdAt, and updates `updatedAt`. | integration | `node --test test/phase3-completion.test.js --test-name-pattern "done success"` | ❌ W0 | ⬜ pending |
| 3-01-02 | 01 | 1 | UX-02 | T-03-01 | Invalid numeric forms, missing ID, and extra args return the exact locked error text and usage behavior. | integration | `node --test test/phase3-completion.test.js --test-name-pattern "done validation"` | ❌ W0 | ⬜ pending |
| 3-02-01 | 02 | 2 | UX-02 | T-03-01 | Leading-zero IDs succeed while nonexistent numeric IDs return a targeted not-found error with no usage hint. | integration | `node --test test/phase3-completion.test.js --test-name-pattern "leading zero|not found"` | ❌ W0 | ⬜ pending |
| 3-02-02 | 02 | 2 | CMD-03 | T-03-03 | Already-done completion returns non-zero and leaves storage bytes unchanged. | integration | `node --test test/phase3-completion.test.js --test-name-pattern "already done"` | ❌ W0 | ⬜ pending |
| 3-02-03 | 02 | 2 | DATA-03 | T-03-02 | Successful `add` and `done` writes both leave `data/todos.json` parseable and structurally valid across later CLI runs. | integration | `node --test test/phase2-persistence.test.js test/phase3-completion.test.js` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `test/phase3-completion.test.js` — completion success, invalid numeric parsing, missing ID, extra args, nonexistent ID, leading-zero acceptance, already-done rejection, and unchanged storage on rejected completion
- [ ] `package.json` — extend `scripts.test` to include the Phase 3 file
- [ ] Shared repo-data lock helper reuse — either copy the proven `.repo-data-test.lock` pattern or extract a helper before adding more repo-local persistence tests
- [ ] Add one assertion that successful `add` still leaves valid JSON after the safe-write refactor so `DATA-03` covers both mutation commands

---

## Manual-Only Verifications

All phase behaviors have automated verification.

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 5s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
