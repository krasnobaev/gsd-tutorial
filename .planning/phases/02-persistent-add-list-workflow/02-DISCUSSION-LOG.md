# Phase 2: Persistent Add/List Workflow - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-06-19
**Phase:** 2-Persistent Add/List Workflow
**Areas discussed:** Rules for `todo add` input

---

## Rules for `todo add` input

| Option | Description | Selected |
|--------|-------------|----------|
| Trim and reject empty-after-trim | Clean boundaries, but no blank todos | ✓ |
| Store exactly as typed | Preserve all whitespace | |
| Trim but allow empty | Normalize edges without validation | |

**User's choice:** Trim surrounding whitespace, reject empty-after-trim input, and preserve internal spacing.
**Notes:** Allow duplicate titles; successful adds should confirm the new stable ID; empty-after-trim input should print a short error plus `todo add` usage; IDs must keep increasing from `nextId`; Phase 2 should add `createdAt` and `updatedAt` as ISO 8601 UTC strings.

---

## the agent's Discretion

- List formatting details beyond visible stable IDs and done status.
- The simplest stable ordering policy that preserves ID consistency and Phase 1 behavior.

## Deferred Ideas

None.
