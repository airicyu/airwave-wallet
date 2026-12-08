---
name: e2e-wallet
description: >-
  Runs Airwave Wallet e2e scenarios in Chrome against a local solana-test-validator
  and the test/e2e mock server. Use when the user asks to run e2e, a scenario
  under test/e2e/scenarios, or to exercise the wallet with the local validator.
---

# Airwave e2e

Scenarios live in [`test/e2e/scenarios/`](../../../test/e2e/scenarios/). Services and setup follow [`test/e2e/README.md`](../../../test/e2e/README.md).

Reply to the user in Traditional Chinese. Do not write passwords, mnemonics, or API keys into scenarios or reports.

## Architecture (keep these apart)

- **`solana-test-validator` (`:8899`)** is **Solana JSON-RPC** (balances, airdrop, send, confirm). Each scenario runs `bun run e2e-validator` to reset the ledger, then `solana airdrop ??--url http://127.0.0.1:8899` when it needs SOL. Do not mock this RPC.
- **mock (`:8787`)** is **extension HTTP only** (Helius activity, Jupiter token search, OpenRouter AI, blockhash probe for another cluster). Responses are synthetic fixtures in [`test/e2e/fixtures/`](../../../test/e2e/fixtures/). Do not hit the live network.

## Mock data (synthetic)

Runtime reads [`test/e2e/fixtures/`](../../../test/e2e/fixtures/) (optional override: `AIRWAVE_E2E_FIXTURES`). Files are handwritten or generated fake data, not production captures. Rules are in that directory's `README.md`.

- `jupiter/tokens-v2-search.json`
- `helius/address-transactions-page1.json`
- `helius/address-transactions-page2.json`
- `openrouter/chat-completions.json` (must contain `What This Transaction Does`)
- `openrouter/decisions.json`

## Before a run

1. `bun run e2e-preflight` (hard-fail if `solana` / `solana-test-validator` is missing, or any of the five fixtures is missing).
2. Load the unpacked extension from `wallet/dist`.
3. **Shell / Side panel (required for connect & sign)**
   - **Never** open `chrome-extension://??src/sidepanel/index.html` (or popout/approval) as a normal browser tab. That is not Chrome? Side panel and breaks the shell.
   - First-run / unlock may use the **toolbar action popup** until Home chrome is visible. Keep that popup at Chrome's default toolbar size. Do not maximize, fullscreen, or stretch it.
   - Once Home is up: open the toolbar popup ??click `#btn-shell-to-sidebar` (sidebar icon; `shell.toSidebar`) so Chrome opens the **real** Side panel via `chrome.sidePanel.open`. Do connect / allow / sign / approve **inside that Side panel**.
   - If the sidebar button is missing, you are not on Home in the action popup yet ??finish onboard/unlock first. Do not fall back to a tabbed extension page.
4. `bun run e2e-mock`, then confirm `http://127.0.0.1:8787/health` is `ok: true`.
5. `bun run test-web` (bind `127.0.0.1` if the default Vite listen is IPv6-only/`localhost`).
6. Apply the wallet settings in the README (**agent sets these after vault exists** — cluster, Devnet RPC, Debug, Mainnet blockhash RPC / Jupiter / OpenRouter at the mock as needed). The Helius field is an API key; do not set it to `http://127.0.0.1:8787`. Do not set a custom RPC on Mainnet. Password/onboard is out-of-band (operator).
7. Confirm **default priority fee is `5000`** before scenarios that assert fee UI (especially `07`). If it is something else (e.g. `25000`), set it back first.
8. For **every** scenario that needs the ledger: run **one** prep, not a manual double airdrop:
   - Preferred: `bun run e2e-prep -- <address>` (kills/restarts validator with `--reset`, airdrops **once**, prints balance, leaves validator running).
   - Or: `bun run e2e-validator` then a **single** `solana airdrop ??--url http://127.0.0.1:8899`.
   - Do **not** airdrop again in the same scenario after prep. Scenario `04` needs no airdrop.
   - After reset/airdrop, Refresh Side panel Assets before trusting the balance (stale UI is common).
9. Do not use the test-web default public Devnet airdrop button.

## Unlock

The password is supplied out of band by the runner. Do not write it into a scenario or a report.
Automated password fill into `chrome-extension://` usually fails ??ask the operator to Unlock by hand, then continue from Home / Side panel.
After unlock, verify settings (RPC, Debug, mock bases) and **priority fee `5000`** before the first scenario.

## Steps and verdict

Follow only that scenario's **Pass** paragraph. Stop if `test-web` `rpc` / `otherRpc` does not match the scenario. On pass, name the scenario file. On fail, name the step and the on-screen text. Do not mark an unrun scenario as passed.

Behavior scenarios are sidepanel only. Do not copy a scenario per shell.

## Alpenglow and confirmation

Local `solana-test-validator` finalizes in about 150ms after Alpenglow. The wallet and scenarios may treat "confirmed" as finalized-only. Do not wait for a separate confirmed intermediate state.

## Visual check

When the user asks to verify UI, follow [`test/e2e/visual/README.md`](../../../test/e2e/visual/README.md). The shot list is only [`test/e2e/visual/matrix.yaml`](../../../test/e2e/visual/matrix.yaml).

Open `refs/{shell}/en/{id}.png` beside the live frame and check that shot's `look` lines. Ignore window height, chrome around the panel, address text, and the exact SOL digits. When the release deliberately changed the UI that the shot covers, retake and overwrite that ref in the same e2e pass, update `manifest.json`, and sync the goldens to MacBook5; still report the shot id, shell, and what changed. Only when the difference is unexplained, or looks like a regression, leave the ref alone and report it to the maintainer. Do not invent goldens for shots never exercised or whose UI is undefined.

## Known limits

- Scenarios 01–26 assert behavior, on-screen state, and logs. `04` and `19` are blocked. `11`–`14` cover 0.61.0 wallet-driven auto-approval. `15`–`18` cover 0.62.0 public/private Send recipient resolution and address-book `.sns` targets on the local Devnet validator; `19` (successful `.sns` resolve) stays blocked because `sns.resolve` uses the selected cluster RPC. `20`–`21` cover 0.63.0 sign failure sheet (button opens a shell-covering sheet and pauses auto-sim) and `BlockhashNotFound` stopping the 3-second refresh while Retry still simulates.
- A real docked Chrome Side panel is hard for ordinary Playwright to drive; agent or manual UI clicks are expected.

## Dangerous test-web samples

Do not click, and do not approve, the test-web panel **危險樣本**. Button ids: `#sign-tx-suspicious`, `#sign-tx-nonce`, `#sign-tx-steal`. They assign the wallet away, advance a durable nonce and transfer SOL, or approve and close token accounts to a stranger. No scenario uses them. If one is open by mistake, reject it. Do not sign it.

## Sign message / Sign in (0.56+)

Scenarios `08`–`10` cover `solana:signOffchainMessage` and `solana:signIn` via test-web `#sign-offchain`, `#sign-in-short`, `#sign-in-full`. Keep the real Side panel open so approvals land there (otherwise the wallet opens a popout). No airdrop. Visual goldens: `approve-offchain-message`, `approve-sign-in-short`, `approve-sign-in-full` (sidepanel × en only).

## SNS recipient (0.62.0)

Scenarios `15`–`18` cover the resolved line under public Send (`#send-recipient`) and private Send (`#private-send-recipient`), plus address-book address / `.sns` cards. Language English: placeholder **Address or name.sns**, label **Address :**, unresolved dash `-`, pill uses `shortAddr` (first 4, ellipsis `…`, last 4).

`sns.resolve` uses the selected cluster RPC, not the `:8787` mock. With Devnet `http://127.0.0.1:8899`, a finished `.sns` name does not resolve (`16`). Do not change cluster or RPC to force a live resolve during the standard run; `19` stays blocked. After unlock, do not reload the extension, so `17` does not test persistence across a restart. Delete any e2e address-book cards at the end of `17`.


## Sign failure sheet (0.63.0)

Scenarios `20`–`21` cover the expected-changes **Failure details** button and sheet, auto-sim pause while the sheet is open, and stopping the 3-second refresh after `BlockhashNotFound`. Language English: title **Failure details**, close aria-label **Close failure details**. Use `#sign-tx-fail` for a normal sim fail and `#sign-tx-cluster-mismatch` with `otherRpc=http://127.0.0.1:8787` for BlockhashNotFound. Do not add a test-web control for this version. Wallet-send inline failure disclosure is out of scope.

## Batch send and shared amount card (0.64.0)

Scenarios `22`–`26` cover the Tokens-tab **Send** / **Shield** 80×72 squares, the batch pick (`#screen-batch-send-pick`, **Select all** tri-state), the batch amount screen (`#screen-batch-send`, recipient `#batch-recipient` above one `.batch-send-card` per token, 50% / **Max** / slider with 1% steps, empty amount prefilled to all spendable), one positive leg through existing public Send, several legs in one transaction, and a multi-transaction plan with the confirm screen (`#screen-batch-send-confirm`, **Reject** `#dock-secondary` + **Confirm**) then one approval per transaction. English **Max** is the label the roadmap calls All.

0.64.0 removed `#send-amount`, `#send-half`, `#send-max`, and `#send-balance` from token-detail Send; `12`, `13`, and `15` now point at the amount-card input. The prefilled all-spendable amount must be replaced with the scenario amount before sending.

`25` and `26` need SPL tokens on the local validator (8 distinct SPL for the multi-transaction split). They were minted for Imported 1 on 2026-12-08 (list `/workspace/e2e-064/spl-mints.txt`). Do not reset the ledger; top up SOL only with `bun run e2e-prep -- <address> --no-reset`. Always pass `--url http://127.0.0.1:8899` to `spl-token`.
