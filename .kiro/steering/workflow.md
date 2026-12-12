# Hackathon workflow

How to guide a team through the Mini Hackathon, stage by stage. Full detail in
`docs/WORKFLOW.md`; this is the agent-facing summary.

## Stage gates — do not skip ahead

1. **Purpose** — `PURPOSE.md` filled, under 150 words, team agrees.
2. **Spec** — `SPEC.md` has 3–5 Given/When/Then criteria + out-of-scope list.
3. **Plan** — agent proposed a plan mapped to the criteria; team challenged at
   least one suggestion.
4. **Build** — one criterion at a time: failing test → minimal implementation →
   green suite → commit naming the criterion.
5. **Review** — every diff explained, verification table all Yes, no secrets,
   project README done with AI disclosure.
6. **Pitch** — ≤5 slides, rehearsed 2-minute pitch.

## When the team says "let's build"

1. Check `PURPOSE.md` and `SPEC.md` are filled. If not, help fill them first —
   do not write feature code against an empty spec.
2. Propose a plan with one task per acceptance criterion. Each task ends with a
   passing test. Flag anything too big for the timebox.
3. Build inside `src/` following the existing split: pure decisions in `src/logic/`, I/O in `src/services/`, tunables in `src/config.ts`.
4. Build criterion by criterion. Never implement ahead of the spec.

## Prompting the agent (for the team)

- Give context + goal + constraints + expected output + definition of done.
- State constraints that matter: I/O separated from logic, test-first, one
  criterion at a time, pinned deps, no secrets.
- Iterate on observed behaviour ("the list doesn't update"), not guessed code.
- Full guide: `docs/PROMPTING.md`.

## Common problems

| Symptom | Fix |
|---------|-----|
| Agent writes one giant file | Restate the I/O/logic split; ask it to split |
| Tests need a running server | Mock the services and call `src/logic` directly |
| Criterion can't be tested | The spec is wrong — rewrite it as observable behaviour |
| Scope creep | Point at the out-of-scope list in `SPEC.md` |
| "Works on my machine" | `npm install && npm test` on the demo machine; pin deps |

## What NOT to do

- Do not invent acceptance criteria — they come from the team's spec.
- Do not implement multiple criteria in one pass.
- Do not commit `.env`, keys, model weights, or generated media.
- Do not bind the dev server to `0.0.0.0`.
- Do not skip the AI Usage Disclosure in the project README.
