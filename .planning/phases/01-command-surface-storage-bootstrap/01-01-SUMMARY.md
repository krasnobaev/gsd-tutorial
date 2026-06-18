# Plan 01-01 Summary

**Plan:** 01-01  
**Phase:** 1 — Command Surface & Storage Bootstrap  
**Status:** Complete  
**Completed:** 2026-06-19

## Delivered

- Added a CommonJS CLI package scaffold with native Node test wiring.
- Added an executable `bin/todo.js` entrypoint.
- Added `src/cli.js` command routing for bare help, `help`, `--help`, unknown commands, and missing `add` / `done` arguments.
- Added `src/help.js` with the canonical help output and command-specific usage text.
- Added smoke coverage for help, unknown-command, and missing-argument behavior.

## Verification

- `node --test test/phase1-cli.test.js`

## Notes

- Help output is now locked to the discussed command order, examples, and storage note.
- Invalid usage remains side-effect free and exits non-zero.
