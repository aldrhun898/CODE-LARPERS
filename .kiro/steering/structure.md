# Project structure

```
JeoLeeMeter/
├── AGENTS.md / CLAUDE.md     Conventions (AGENTS.md is canonical)
├── README.md, PURPOSE.md, SPEC.md, SUBMISSION-CHECKLIST.md
├── package.json              ALL pinned dependencies
├── scripts/fetch-assets.mjs  Model download (postinstall)
├── public/references/        jeo.jpg, gehlee.jpg (team provides)
├── src/config.ts             Every tunable
├── src/logic/                Pure functions (AC logic)
├── src/services/             Browser / model I/O
├── src/components/, App.tsx  UI
├── tests/                    Vitest: one file per AC + app flow
└── docs/                     WORKFLOW, PROMPTING, PRESENTATION
```

## Where to work

- Building the app: `src/` and `tests/` — keep the logic/I/O split.
- Filling deliverables: `PURPOSE.md`, `SPEC.md`, project `README.md`.
- Updating conventions: `AGENTS.md` first, then propagate to `CLAUDE.md` and
  the steering files here.

## Naming conventions

- TypeScript: strict mode, explicit types on exports.
- Tests: `*.test.ts(x)` in `tests/`, AC id in the file name (e.g. `ac02-similarity.test.ts`).
- Criteria IDs (`AC-01` …) appear in test names, commit messages, and the
  `SPEC.md` verification table.
