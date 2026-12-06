# 0.63.0 how

No new command and no storage key. `ui.simulatePendingTx` and `ui.probeSignBlockhash` stay as they are.

| Path | Change |
|------|--------|
| `wallet/src/approval/fail-detail-sheet.ts` | Sheet, snapshot, open flag, close, and dismiss without starting a sim |
| `wallet/src/approval/sign-tx-deltas.ts` | Failed expected-changes card opens that sheet |
| `wallet/src/approval/shell/sign-tx.ts` | Auto-sim skips while the sheet is open or after `BlockhashNotFound`. Closing the sheet calls `runSimulation("auto")` |
| `wallet/src/approval/shell/session.ts` | `blockhashNotFound`, cleared with the sign-tx session |
| `wallet/src/approval/dom/send-status.ts` | Entering send status dismisses the sheet without starting a sim |
| `wallet/src/popout/styles/deltas.css` | Sheet column and `.sim-fail-log` without the 240px cap |
| `wallet/src/shared/i18n/messages/approval.ts` | `sim.closeFailDetails` |

`isBlockhashNotFoundErr` matches the string `BlockhashNotFound` or a one-key object whose only key is that name. Other failures keep the 3-second timer.

Check: `npm run typecheck` in `wallet/`. Hand-test the sign-approval failure sheet. Do not add a test-web button.
