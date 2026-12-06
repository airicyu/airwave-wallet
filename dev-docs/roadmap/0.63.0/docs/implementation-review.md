# Implementation review — 0.63.0

## Round 1

- Reviewed at: working tree after the sign-approval failure sheet, log flex, and `BlockhashNotFound` auto-sim stop.
- Design review was not opened. The user had already walked the sheet in the extension and asked to ship this behavior as 0.63.0.
- `npm run typecheck` in `wallet/` succeeded.
- Acceptance 1–3 match the sheet the user walked (open, snapshot, close, and the log filling the sheet).
- Acceptance 4 is the `err === "BlockhashNotFound"` stop in `runSimulation` after a result is accepted. Retry and Apply CU stay on `runSimulation("user")`.
- Acceptance 5: `startBlockhashProbeOnce` is still one call from `renderSignShell`. The stop flag is not read by `blockhash-probe.ts`.

No open HIGH or MEDIUM.
