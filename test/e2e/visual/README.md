# Visual check

Shot list: [`matrix.yaml`](./matrix.yaml). One golden per shot: `refs/{shell}/en/{id}.png`. [`manifest.json`](./manifest.json) records which wallet version those PNGs were taken from.

Locale is English. Popup shots use the toolbar action popup at Chrome's default size. Approve shots are sidepanel only, opened with `#btn-shell-to-sidebar` from Home. Do not open the sidepanel as a tab, and do not maximize the popup.

## How to check

For each shot, reach the frame in `enter` / `trigger`, then look at the live UI next to the golden. Judge only that shot's `look` lines.

These differences are expected and are not failures: Side panel height, pixels outside the wallet surface, the account address, and the exact SOL amount.

If a `look` line is missing or wrong, say which shot and shell, and whether changelog / design demos / roadmap for the manifest version explain it.

Judge the cause yourself. When the release deliberately changed the UI that the shot covers (changelog, roadmap, or the diff says so), retake and overwrite `refs/{shell}/en/{id}.png` in the same e2e pass, update `manifest.json`, and sync the goldens to MacBook5. Do not wait for the maintainer to confirm the retake. Still report which shots were retaken and what changed in each. Only when the difference is unexplained, or looks like a regression, leave the golden alone and report it to the maintainer.

Do not invent goldens for shots that were never exercised in the pass, or whose UI is undefined.

## Record

Build `wallet/dist`, load it, start mock and test-web, and `bun run e2e-prep -- <address>` when the shot's `prep` is `e2e-prep`. Save the new PNG over `refs/{shell}/en/{id}.png` and update `manifest.json` (`walletVersion`, `branch`, `git`, `recordedAt`).

The 0.62.0 shots `send-recipient-unresolved`, `send-recipient-address-pill`, and `address-cards-add` are in the matrix only. They have no `refs/` PNGs yet, and `manifest.json` still records the older recapture. Check the live UI against those `look` lines; do not invent goldens until the maintainer asks to record them.

The 0.63.0 shot `approve-fail-detail-sheet` is in the matrix only. It has no `refs/` PNG yet. Check the live UI against those `look` lines; do not invent a golden until the maintainer asks to record it.

0.64.0 deliberately changed the Tokens tab (Send / Shield row) and added batch send. The shots `tokens-tab-batch-actions`, `batch-send-pick`, `batch-send-amount`, and `batch-send-confirm`, and the existing `home-assets` goldens (popup and sidepanel, which predate that row), are to be recorded in the 0.64.0 e2e pass under the rule above: retake/write each `refs/{shell}/en/{id}.png`, update `manifest.json`, and sync to MacBook5.
