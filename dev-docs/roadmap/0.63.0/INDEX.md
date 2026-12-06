# 0.63.0 — Sign failure sheet and expired blockhash

- **Status:** `shipped`
- **Parent:** [0.62.0](../0.62.0/INDEX.md) is shipped. The cluster-mismatch probe in [0.53.0](../0.53.0/INDEX.md) stays as it is.
- **This file is the requirement.** [docs/how.md](./docs/how.md) names the files. The inline failure disclosure in [0.57.0](../0.57.0/INDEX.md) applies only where this INDEX does not replace it.

## Product

On the sign-approval expected-changes card, a failed simulation no longer expands an inline disclosure. The control labeled `sim.failDetails` opens a sheet that covers the sign shell, the same kind of full-screen layer as the sign AI report. The sheet shows the error JSON and logs from the moment it opened. A later simulation does not rewrite that text.

While the sheet is open, the 3-second auto-sim does not start, and an auto-sim that was already in flight does not paint the card when it returns. Closing the sheet starts one auto-sim. Escape and the close control both close the sheet. Copy writes that same snapshot.

The log fills the sheet under the title. It is not limited to the global `pre` height of 240px.

When a simulation result has `outcome` `fail` and `err` is `BlockhashNotFound`, auto-sim stops for that approval. The blockhash on that transaction does not become valid again. Manual retry and Apply CU still call simulate. Approve stays under the existing rules, including the one-shot cluster-mismatch probe.

## Strings

| Key | zh-Hant | zh-Hans | en |
|-----|---------|---------|-----|
| `sim.closeFailDetails` | 關閉失敗詳情 | 关闭失败详情 | Close failure details |

`sim.failDetails` is unchanged.

## Decided

| Topic | Decision |
|-------|----------|
| Entry | The expected-changes card shows a button, `sim.failDetails`, instead of a `<details>` disclosure. |
| Sheet | The sheet mounts on `.approval-sign-shell`. Its title is `sim.failDetails`. Copy uses the snapshot. Close is the × control (`sim.closeFailDetails`) or Escape. |
| Snapshot | The text is `err` JSON, a blank line, then logs, taken when the sheet opens. |
| Pause | `runSimulation("auto")` returns immediately while the sheet is open. The 3-second timer skips. A response that arrives while the sheet is still open is not written into the card, except `NOT_FOUND`, which dismisses the sheet and shows the expired approval. |
| Resume | Closing the sheet calls one `runSimulation("auto")`. |
| Log size | `.sim-fail-log` clears the global `pre` `max-height` and grows in the sheet column. |
| BlockhashNotFound | After that `err` is accepted, `sess.blockhashNotFound` is set and the auto-sim timer is cleared. The next approval clears the flag. |
| Still simulates | Retry and Apply CU use `runSimulation("user")` and are not blocked by the sheet pause or by `BlockhashNotFound`. |
| Cluster probe | `ui.probeSignBlockhash` still runs once per approval. Auto-sim stopping does not remove the mismatch card, re-run the probe, or change when Approve is disabled. |

## Out of scope

- The wallet-send status failure disclosure stays inline.
- `renderSimulationNotice` is not the sign-approval path and is not changed.
- A durable-nonce transaction is not a special case. If its simulate `err` is `BlockhashNotFound`, auto-sim stops the same way.
- No new command, storage key, or Wallet Standard method.

## Acceptance

1. A failed sign simulation shows `sim.failDetails` as a button. Opening it covers the sign shell with the error and logs from that click. Copy writes that text. × and Escape close the sheet.
2. While the sheet is open, the 3-second refresh does not replace the card or the sheet text. Closing the sheet runs auto-sim again.
3. The log area fills the sheet under the title and scrolls inside that area when the text is long.
4. After a result whose `err` is `BlockhashNotFound`, the 3-second refresh stops. Retry and Apply CU can still simulate. Approve follows the same rules as before, including a cluster mismatch.
5. The cluster-mismatch card still appears from the one-shot probe, and stopping auto-sim does not clear it.

## Hand test

- Sign-approval popout or side panel, one transaction whose simulation fails.
- Open the failure sheet, leave it open across a refresh interval, then close it.
- No test-web change. No full-suite test command. `npm run typecheck` in `wallet/` must succeed.
- The user walked the failure sheet in the extension on 2026-12-06 and accepted this version.

## Tracks

1. Failure sheet, auto-sim pause, log flex, and the `BlockhashNotFound` auto-sim stop.
