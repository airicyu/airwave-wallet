# Changelog

## 0.64.1 — 2026-12-09

### SNS resolve

`sns.resolve` calls `GET https://sdk-proxy-v2.sns.id/resolve/<name>` and reads the proxy envelope. The service worker no longer depends on `@solana-name-service/sns-sdk-kit`. A missing RPC URL still returns `RPC_MISSING` and does not call the proxy. The selected RPC is not sent on the request.

### Batch pick

Opening Send on the Tokens tab starts with nothing selected. A one-transaction batch send clears that selection when the approval succeeds. Leaving the address book for the Tokens tab clears it too. Back from the amount screen still keeps the selection.

---

## 0.64.0 — 2026-12-08

### Tokens-tab batch send

The Tokens tab has a Send button above the list, in the same chrome as the private-balance actions. Confirm on that amount screen, and on token-detail Send, stays disabled until the recipient resolves to an address. A missing recipient does not show an error on the form. It opens a pick of those tokens in list order, with a checkbox in front of each row and a select-all control above the list. Select-all is empty, a dash, or checked. A dash click selects every row. A checked click clears the selection. One positive amount uses the existing public Send, including auto-approval. Two or more that fit in one transaction do the same. A plan that needs more than one transaction shows a confirm screen first, then one approval at a time.

### Amount card

The batch amount screen, token-detail Send, and Private Send share one card. The recipient is above the card. The card shows the token, the spendable balance, the amount, 50%, All, and a slider whose percent is rounded to 1%. A drag stops on each 1%. An empty amount opens at 100% of that screen’s spendable balance. For SOL, spendable is the balance minus one fee reserve. Private Send uses the private balance. Shield uses the same public-send slice.

### Private send note

On Private Send, “this address is not registered” sits on the line under the resolved address.

### Asset action buttons

Send, Shield, Unshield, and Merge on the Tokens tab, the Private balances tab, and both token details are equal 80×72 squares. The icon sits above the label, the row is centered, and every icon uses the accent color. The Tokens tab also has Shield, which opens the same token list as Private balances Shield. The Shield amount screen uses the same amount card as Send, with 50%, All, and the slider. An empty amount opens at all of the spendable balance. SOL still keeps one fee reserve.

---

## 0.63.0 — 2026-12-06

### Sign failure sheet

A failed simulation on the sign-approval expected-changes card opens a full-screen sheet instead of an inline disclosure. The sheet keeps the error and logs from the moment it was opened. Auto-sim pauses while it is open and runs once when it closes. The log fills the sheet under the title.

### Expired blockhash

When simulation fails with `BlockhashNotFound`, the 3-second auto-sim stops for that approval. Manual retry and Apply CU still simulate. The cluster-mismatch check and its Approve lock are unchanged.

---

## 0.62.0 — 2026-12-01

### SNS recipient

Public Send and private Send accept a Solana address or a `.sns` name. The line under the field shows the address that will be used. The address book can store either target. `.sol` is not resolved.

---

## 0.61.0 — 2026-11-29

### Wallet-driven changes confirm

Wallet-driven one-transaction actions (Send, Shield, Unshield, private Send, Register, and Merge of 52 notes or fewer) sign and submit when the user leaves the form, then show the existing confirming spinner. Settings has a Transaction approval row between Transaction fee and Wallet lock. Its switch, Wallet-driven transaction auto approval, defaults to on. Turning it off shows today’s approval screen with an action heading. Close-empty and Merge of 53 or more notes keep their current confirms. Site sign requests stay on approval.

### Dependency bumps

Direct wallet dependencies move to React 19.3.1, Vite 8.4.0, `@types/chrome` 0.3.9, `@types/react` 19.3.3, `@vitejs/plugin-react` 6.3.0, `@crxjs/vite-plugin` 3.0.0, and the Solana Kit 8.6 set: `@solana/kit` 8.6.0, `@solana/kit-plugin-rpc` 0.23.0, `@solana-program/compute-budget` 0.20.0, `@solana-program/system` 0.16.0, `@solana-program/token` 0.18.0, `@solana-program/token-2022` 0.20.1. Behavior of wallet-driven confirm is unchanged.

### Popout account chip

The popout sign-approval account chip lays the avatar, the account name, and the copy button in one row. `wallet/src/popout/styles/chrome.css` gives `.bar-wallet-hit` the same horizontal layout the popup already had.

---

## 0.60.0 — 2026-11-23

### Token-2022 Scaled UI Amount

Home, Home Activity, and in-wallet Send show Token-2022 Scaled UI Amount balances aligned with Jupiter-style scaled units (for example xStocks after a split). Jupiter USD totals use the scaled quantity. On-chain transfers still use raw smallest units; the send form converts scaled input to raw.

### Sign simulation

Sign-approval SPL balance deltas use the same scaled display after simulation.

## 0.59.2 — 2026-11-19

### Decisions model

The default transaction-AI decisions model is `liquid/d1.2`. `liquid/d1` remains only the 0.39 migrate reference and is not called.

### Report model

The default report chain is `~deepseek/deepseek-flash-latest`, then `inclusionai/ling-3.0-flash`, then `nvidia/nemotron-3.5-lightning`.

### Sign-risk page

The sign-risk page uses the same dark panels as the connect page. Its default prompt includes the wallet's newer reading rules for one transaction, including Shielded Pool and User Registry.

## 0.59.1 — 2026-11-13

### Private amount decimals

Private token amounts use the mint's decimals, so a 6-decimal balance such as 0.4 USDC is no longer shown as raw base units.

### Balance line

Send, Shield, Unshield, and private Send use the same smaller balance line so the label and amount stay on one line.

## 0.59.0 — 2026-11-13

### Combined account add

Adding local wallets on create or manage uses a checkbox list. A line above the list asks which wallet accounts to add. Pasting addresses uses a multi-line field, so several public keys can be pasted at once. Manage Confirm adds each new address, then returns to the manage page.

### Settings screens

Back from AI settings returns to Settings. Confirm and discard use the same boxed green tick and red cross, lined up with the field beside them. On a custom report or grading model, the tick and cross appear only after that model id changes, and dragging a row writes the new order immediately. Default model rows stay plain cards. An RPC URL shows the tick and cross only after the field changes. Each Settings hub row starts with an icon, and the fee, lock, and debug labels drop the extra word “settings”.

### Private balances

The private tab has Shield and Unshield pickers. Action buttons sit two per row. Send, Shield, Unshield, and Merge UTXO use the same accent color on every screen. UTXO rows are cards with a short id, a copy control, and an amount plus its unit. Confirm shows a spinner while a proof is built. An approval screen with no request id leaves that screen. Chinese labels say 轉入私人 and 轉回公開. Register builds one transaction and opens the normal approval screen. The wallet signs it only after the user approves.

### Type

Body text stays Segoe UI. UTXO receipts, wallet addresses, and balance amounts use Menlo, then Cascadia Mono, then `ui-monospace`.

### Private USD totals

Private Mainnet rows show a Jupiter USD total. When no price is available, that slot stays empty, including on Devnet.

### Helius API key

Settings asks for a Helius API key and stores the key. Private balance and Mainnet Activity call the official Helius hosts with that key.

### Sign AI and the derivation message

Sign AI names privacy-ring deposit, transact, merge, and user-registry instructions. The report prompt teaches an instruction-first reading of one transaction. Decisions grades from program labels, privilege flags, and asset-path clarity, without naming product programs, so a labeled no-transfer setup with clean flags may be low. A payload containing `TSPP/derive/v1` is rejected before approval.

### Source file headers

Every `.ts` and `.tsx` file under `wallet/src` has an English header. Files that had no header, or only one sentence, now say what the file owns in a short paragraph. A second paragraph is used only where a wrong edit would drop a batch, sign later merge groups without another approval, or ignore the notes the user selected.

### Folder grouping

Combined-account screens live under `popup/accounts/combined`. Seed generate, burner generate, seed import, and secret import each have their own folder under `popup/onboarding`. Home lists live in `popup/home`. The popup approval host lives in `popup/approval`. The first-run mark, the reroll button, and the legal document view live with onboarding. The password field stays shared, because unlock, import, reveal, and change-password all use it.

### Shared privacy helpers

Shield, Unshield, Send, and Merge share one check for an unlocked signing account and a Helius RPC, and one step that queues the built transaction for approval. Send and Unshield share one note order: largest amount first, then id, taking notes until the amount is covered. Those screens, the private tab, the token detail, Shield, and Merge read registration through one status helper.

### Note binding and merge confirm

Send and Unshield send the selected note ids, and the proof spends that set. More than 40 ids is rejected before a proof is built. A merge of 52 notes or fewer still uses one approval. More than 52 notes are proved first, then one confirm screen signs those transactions. Register opens the normal approval screen and signs only after the user approves.

### Build

Poseidon uses `@lightprotocol/hasher.rs` slim instead of the fat inlined WASM bundle. The build copies only `hasher_wasm_simd_bg.wasm` and always loads that SIMD module. `SOL_MINT` lives in `shared/privacy/sol-mint.ts`; popup and background compare against it without importing that constant from `@heliuslabs/spr`.

### Still open

The approval screen still does not show the private change amount.

---

## 0.58.0 — 2026-11-11

### Combined account create

Creating a combined account stages local wallets until Confirm, then adds them and returns to the create screen.

### Combined account manage

A combined account's kebab opens the Manage page. That page can open the member screen, or remove that account with no confirmation.

---

## 0.57.0 — 2026-11-06

### test-web samples

test-web follows the wallet cluster and groups its buttons. It adds three sign-only danger samples: an Address Lookup Table create plus Assign of the fee payer, a durable nonce advance plus a 0.001 SOL transfer, and a 0.001 SOL transfer with unlimited approve, SetAuthority, and close.

### Compute unit probe

A failed CU probe no longer uses a partial `unitsConsumed` value as the limit.

### Sign AI

Sign AI names those system instructions. A durable nonce floors the level at watch, because the signature can be submitted later.

### Simulation failure

Simulation failure details are 320px tall. They keep the disclosure marker, and the text can be copied.

### e2e

e2e must not run or approve those three samples.

---

## 0.56.0 — 2026-11-05

### Off-chain message

The wallet advertises `solana:signOffchainMessage` for version 1 messages. An off-chain message uses the Sign message screen and shows the UTF-8 text.

### Sign in

The wallet advertises `solana:signIn` at feature 1.1.0. Sign in shows the composed SIWS statement. Approve signs that text, or wraps it as a version 1 off-chain message when the site sets `useOffchainMessage`.

### Message card

The message card shows nine lines before it scrolls.

### test-web

test-web adds off-chain, Sign in short, and Sign in full.

---

## 0.55.0 — 2026-11-05

### e2e steps

There is no wallet change. Scenarios `01`–`07` are short English steps with a single Pass paragraph.

### Visual checks

Visual checks use `test/e2e/visual/matrix.yaml` (`look` lines) and the English PNGs under `refs/`. A miss is reported, and the golden image is replaced only after confirmation. There is no pixel-diff script.

---

## 0.54.0 — 2026-11-04

The wallet signs, simulates, and sends v1 transactions, and builds token send and close-empty as v1. Settings has a default priority fee of 5000 lamports. A v1 approval shows CU limit and that priority fee. Legacy and v0 still use CU price. `signTransaction` and `signAndSendTransaction` advertise version `1`. test-web adds the v1 fee-card and sign-and-send samples. The e2e harness ships with this version: sanitized fixtures under `test/e2e/fixtures`, Bun `e2e-preflight` / `e2e-mock`, the side-panel-first skill, and scenario `07-v1-sign`. Helius settings accept a localhost HTTP origin.

## 0.53.0 — 2026-10-31

A new install with no stored cluster starts on Mainnet. A wallet that already saved Devnet stays on Devnet. Sign approvals on Devnet show the Home strip. Opening a transaction approval checks the blockhash on both clusters; a hash that is still valid only on the other cluster shows a mismatch card and leaves Approve disabled. On the RPC screen, a successful confirm closes the URL editor. Unused approval and home barrels are gone, combined member drag is one helper, settings CSS is split by screen, and connect-consent rules are one shared sheet. Behavior and class names are unchanged.

## 0.52.0 — 2026-10-25

The add-account screen lists the same five destinations as an icon, a title, and one subtitle. Popup and sidebar share that list. The import sub-chooser stays title plus chevron. The first-run RPC guide link says to request an RPC endpoint from Helius, without calling it a free API key. Settings ends with Debug mode settings, off by default. While it is on, that page shows Jupiter API URL and OpenRouter base URL; those overrides are ignored when debug is off, and empty values still use the built-in origins.

## 0.51.0 — 2026-10-21

Create combined uses the same main-wallet card and member sheet as manage. Members are added from the plus button (paste one or many addresses, or pick a local account). The circle sets the draft main wallet, the grip reorders, and trash can remove the last member. The optional name field stays. Create still sends `wallet.createCombinedAccount` and does not write member names. The draft clears when leaving the create flow. `wallet/src/approval/shell/cu.ts` and `wallet/src/shared/tx/simulate-pending-tx-types.ts` gain an English responsibility header only.

## 0.50.0 — 2026-10-21

`wallet/src/shared` is grouped into domain folders (`i18n`, `protocol`, `accounts`, `vault`, `rpc`, `tx`, `send`, `close-empty`, `tx-ai`, `home`, `shell`, `marks`). Callers import each folder's `index.ts`. Key material is `shared/vault`, separate from account records. `uuid` now sits beside close-empty planning, and lamport formatting sits beside the close-empty popup. Exported names, commands, and storage keys are unchanged. `PopupMarkup`, the home-token service, the sign-transaction body, popup app state, and combined-account manage are split so each file stays under 400 lines. The message catalog stays one file, with a prefix comment at each section. Popup and popout CSS now live under `styles/`; each `style.css` is the import list. Class names are unchanged. `approval/tx-ai.css` stays with the tx-ai widget. The popout sign window uses the same scroll shell as the popup (`approval-sign-scroll` scrolls; the dock stays put). The transaction-fee rule stays one block in the send-status sheet.

## 0.49.0 — 2026-10-20

Popup screen CSS moves into feature sheets imported from `popup/style.css`. Onboarding, settings, and accounts screens each live in their own file; the old `*Screens.tsx` barrels only re-export. The approval shell is React (`ApprovalShell` plus `shell/`, `dom/`, and `components/` under `wallet/src/approval/`); `ApprovalHost`, `SignFlowPage`, and the popout still use the same commands and class names as 0.48.0. In the side panel, stacked site flows bind the shared runtime only on the top layer; `signAndSendTransaction` confirmed still auto-dismisses after about one second; reject on a later `signTransaction` no longer leaves a blank sign view. On Helius, Jupiter, and OpenRouter secret rows and on the custom RPC editor, the confirm control uses `--ok` and the discard control uses `--danger`.

## 0.48.0 — 2026-10-19

**Wallet lock settings** (Settings hub, below Default CU price) groups idle auto-lock and **Wallet lock password**. Idle auto-lock defaults on; lock-after minutes default to 10. When it is on and the wallet is unlocked, a `chrome.alarms` countdown runs only while no toolbar popup, side panel, or sign popout is open; when it fires, the wallet locks like a manual lock and does not reject pending requests. Helius, Jupiter, and OpenRouter secret rows still show reveal and pencil on the idle row; edit shows confirm and discard only. The hamburger **Network** page lists only Devnet and Mainnet radios with no RPC URL on that screen.

## 0.47.1 — 2026-10-18

A dApp `signTransaction` or `signAndSendTransaction` that omits `chain` uses the cluster selected in the wallet (`solana:mainnet` or `solana:devnet`). A chain the dApp does send must still match that cluster.

## 0.47.0 — 2026-10-17

Account list, combined manage, and address book rename all use a sub-screen. Combined manage shows only the main wallet and members: the main-wallet label sits outside the card; members use a circular check to pick the main wallet, and clicking the row (except the grip and the buttons on the right) also switches it. Members can be reordered and can have an optional name. Switch-main hides rename, delete, and add. Signing icons are copper; watch-only icons are blue. Address-book names may be empty.

## 0.46.0 — 2026-10-17

Helius, Jupiter, and OpenRouter secret rows show only reveal and a pencil until edit. After the pencil loads the plaintext, confirm writes; discard and blur do not. Network moved from the settings hub to the hamburger menu, between Address book and Settings. The page is still a Devnet / Mainnet radio.

## 0.45.0 — 2026-10-15

The Wallet Standard `icon` in the dApp connect picker is the same embedded `public/icon128.png` as the extension, not a 1×1 red square.

## 0.44.0 — 2026-10-15

Tx AI report and grade can each be **default** (a built-in ordered chain, not stored) or **custom** (up to 5 ids). OpenRouter completion falls through the chain (404 / 502 / 503 try the next; 429 waits 1s and retries once). The sign-approval AI row keeps its previous layout. An SPL expected-delta row can copy the full mint next to the short mint. SOL and Wrapped SOL do not show copy.

## 0.43.0 — 2026-10-15

Address book: the hamburger item under Wallet accounts can add, rename, copy, delete, and drag-reorder. Send can pick a recipient full-screen from wallet accounts or the address book, and can still paste another address. Stored in `airwave.addressBook.v1` without a schema-generation bump.

## 0.42.0 — 2026-10-14

A combined wallet account can send from token detail through the existing send flow when the current wallet can sign. The spendable amount is that one address's balance, not the Home total. Other members are not merged into the same transaction. No send when the current wallet cannot sign. No new screen and no sweep.

## 0.41.0 — 2026-10-14

New mnemonic and burner accounts preview before they are saved: the page opens with a public key, the dice rerolls locally, and create / generate writes only after that. The mnemonic page no longer copies the whole phrase. Burner generate saves the key shown on screen; if it cannot be unlocked the command fails and does not mint a different random account. The tx AI report chain's first fixed id is `~deepseek/deepseek-flash-latest` again, including new installs. Stored model ids are not rewritten.
## 0.40.0 — 2026-10-14

Site connect consent centers the site and the current account. The primary button is Connect. The explainer sentence is gone. Settings tx AI: choosing Other for the report or grade model opens the custom id field again.

## 0.39.0 — 2026-10-14

Closing the Chrome side panel while it is approving `signTransaction` or `signAndSendTransaction` rejects and returns to the opener, matching popout close. Settings tx AI: report and grade each have two fixed models plus Other for an OpenRouter id. The report default is `apodex/apodex-1.1-mini:free`.

## 0.38.0 — 2026-10-13

Home holdings and sign expected-delta rows share a trust shield: a green verified shield before the token image, with the integer organic score on the shield's lower right when the score is greater than 0. Unverified rows leave the left cell empty and do not draw a score.

## 0.37.0 — 2026-10-13

Security: an in-flight approval cannot be swapped for different content under the same requestId. After a connected tab leaves that site, account-changed and disconnect no longer send the public key to the new page. The site's connection trust remains.

## 0.36.0 — 2026-10-12

Sign approval: if the transaction already sets Compute Budget CU limit and price, the message is not rewritten by default (no `workingTx`; the original bytes are signed). Only a missing limit or price is filled in. The approval still shows CU and fees. Apply CU writes the payload and re-simulates. Fixes swaps such as Jupiter that already embed CU.

## 0.35.0 — 2026-10-12

Window title and `html lang` follow the Settings language. Popup, sidebar, and approval popout `document.title` is one catalog sentence (Wallet, Approval, Connect, and so on) with no `Airwave —` prefix. An in-shell approval does not rename the wallet window. Sandbox and offscreen are unchanged.

## 0.34.0 — 2026-10-12

Sign AI: the service worker runs decode, the same simulate as approval (transaction blockhash), and batched `getMultipleAccounts` (up to 60 resolved accounts plus fee-payer balance) before the sandbox. `preflightPubkeys` go into the prompt. The model should not re-query pubkeys already in the manifest (the host returns a note). OpenRouter drops only `decode_message` and `simulate`. Other read-only RPC tools stay for gaps. Grading reuses preflight. `TX_AI_MAX_STEPS` is 8. A `BlockhashNotFound` on the approval delta does not stop AI analysis.

## 0.33.0 — 2026-10-12

Each sign-approval expected-delta row is a fixed trust shield (verified or not), a round token image, a name, and the delta. On mainnet, after simulate, the service worker fills icon, symbol, and `isVerified` from Jupiter Tokens v2. An unverified row does not use the symbol as the primary label. Devnet does not call Jupiter. The 0.32.0 three-second refresh still updates only the delta body.

## 0.32.0 — 2026-10-11

Sign-approval simulate uses the transaction's own blockhash (no `replaceRecentBlockhash`). While the page is visible, only Expected changes refreshes every 3 seconds. Failure copy stays in that card. Refresh and Inspector sit side by side on the first screen. The fee is signature fee plus CU, computed locally, with an expandable breakdown. The simulate round trip does not change the fee text. The site is centered, ellipsized when long, and copies the full origin. A divider sits under the account widget. AI is one card under the title (while running, "AI analyzing" on the right; when done, risk index plus report). Timeout is 60s, a single LLM call 55s, shown as analysis timed out. Other failures say analysis did not finish. No report opens without a body. A fixed disclaimer sits under the overlay title. The bottom row returns to the top. The Settings AI switch defaults on (an OpenRouter key is still required). The AI `simulate` tool still replaces the blockhash.

## 0.31.0 — 2026-10-11

Build chain is Vite 8.3.4 (Rolldown), `@vitejs/plugin-react` 5.2.0, and TypeScript 7.0.2. `@crxjs/vite-plugin` stays 2.7.1. Direct `wallet` dependencies use exact versions. Content-script and inject entries were renamed so Rolldown does not collide same-name chunks. Extension-page HTML rewrites `/assets/` and `crossorigin` to relative paths. Rolldown shares the service-worker entry with extension pages, so background listeners register only in the service worker. Otherwise the approval page answers failure first and tx AI runs only one round. Sign, send, and multi-step AI through Decisions were hand-tested. Expired-blockhash copy is unchanged.

## 0.29.0 — 2026-10-10

Mainnet requires the user's own JSON-RPC. The official public endpoint is not used. First run: language, then password, then the RPC guide (skip or configure to finish). Home stops until mainnet RPC is ready. Helius and Jupiter stay optional and are not an RPC fallback. Devnet may still use the official public RPC.

## 0.28.0 — 2026-10-10

Home Activity loads an older page when the list hits the bottom (Helius / RPC `before`). Row time is local `YYYY-MM-DD HH:MM:SS`. When a mint is known, the left side is an https token icon, and a Jupiter or holdings-cache symbol replaces the short mint.

## 0.27.0 — 2026-10-10

Custody and signing boundary: session keeps only salt and the AES key. Plaintext secrets stay in service-worker memory. `workingTx` only patches Compute Budget locally and no longer fetches lookup tables to edit CU. A dApp signature requires an existing connection. `signTransaction` must carry the same chain as the wallet. Before approve, the tab origin must still be the original one. New vaults use 600000 PBKDF2 iterations. `getState` no longer returns Jupiter or Helius plaintext.

## 0.26.0 — 2026-10-10

Fixes: mnemonic import preview follows Standard versus CLI / Ledger. Combined holdings expand with a 34px chevron, two-line members, and a share bar sorted by amount. The unlock screen focuses the password field when it is shown. Account kinds use three stroke icons (signing, watch-only, combined). The top bar no longer uses a letter avatar. Accounts can drag cards to reorder. Combined manage splits member addresses and local accounts. Deleting an account or a member asks first. `airwave.schemaGeneration` stamps generation 1 and does not change existing `*.v1` shapes.

## 0.25.0 — 2026-10-10

The wallet shell switches between the toolbar action popup and the Chrome side panel: one Home icon. Shell mode is whether the side-panel document is alive, not a setting. While the side panel is open, the toolbar action focuses it and site approvals stack inside the shell. Otherwise popup / popout. Wallet send and close-empty stay in the current shell. `uiHost` is `"window"` or `"sidebar"`, not `"popup"`.

## 0.24.0 — 2026-10-09

Refactor with the same behavior as 0.23.0. `AGENTS.md` says a `wallet/src` `.ts` under 50 lines may omit a file header, and 50 lines or more need an English responsibility comment (at most 100 words). The tree was filled in, except `ui-messages.ts`. The 400 and 150 line thresholds apply. `background/wallet` commands moved under `commands/` split into account, combined, and session. `simulate-pending-tx.ts` and `close-empty-service.ts` split into sibling modules and the old files were removed. Command strings, storage, screens, and the three-locale catalog are unchanged.

## 0.23.0 — 2026-10-08

Wallet chrome in three languages (Traditional Chinese, Simplified Chinese, English). Settings' first row is language. Shared `ui-messages` catalog and `t(locale, key)`. Service-worker errors use stable codes that the UI translates. Popup and popout use font plan B. Unlock and confirming titles drop `letter-spacing: 0.02em`. The product image is on unlock and first password (64px) and About (40px).

## 0.22.1 — 2026-10-08

Activity row Orb URLs drop `/history` (`https://orb.helius.dev/tx/{sig}?cluster=…`). Pages with `/history` do not exist.

## 0.22.0 — 2026-10-08

Home top pill hugs its content (round two-letter avatar, centered name, copy on the right, no short address). Devnet only: an orange badge to the right of the pill. A successful address copy shows a check and "Copied" for about 1.6 seconds. Manual holdings refresh has a 3 second cooldown arc. Activity row tails open Helius Orb. Close-empty confirming hides the top bar and uses the same dash-ring as send. Sign phase 1 uses Kit `estimateResourceLimitsFactory`. The suggested CU limit formula stays 0.11.0.

## 0.21.1 — 2026-10-08

Close-empty: `planCloseEmpty` adds margin to Kit's CU estimate (×1.25, headroom for two Compute Budget instructions, minimum 10k) so preflight does not hit `ComputationalBudgetExceeded`. If WebSocket confirm fails, `commitCloseEmpty` polls `getSignatureStatuses` over HTTP so a chain success is not shown as a chain failure. The recycle checklist shows SYMBOL and icon (holdings, then mainnet Helius zero balances, then Jupiter).

## 0.21.0 — 2026-10-08

Home Tokens can scan and close token accounts with a zero balance and reclaim rent as SOL. The flow stays in the popup: pick, confirm, one send. Commands are `wallet.listClosableTokenAccounts`, `wallet.planCloseEmpty`, and `wallet.commitCloseEmpty`. Kit estimates CU. The plan executor signs and sends (`@solana/kit-plugin-rpc`). No popout, no new pending kind, and `walletSend` is unchanged. RPC rate limits and Kit technical errors use a bottom warn toast (about 4 seconds, click to dismiss) instead of a long decode under the list. Refresh merges the token-account scan so background refresh does not run twice.

## 0.20.0 — 2026-10-07

`wallet/` and `test-web/` Solana clients moved from `@solana/web3.js` v1 to `@solana/kit` and `@solana-program/*` (system, token, token-2022, compute-budget). RPC, codec, session signer, sign, simulate, CU rewrite, wallet-built send, inject address checks, and test-web transaction build all use Kit. The vault still stores bs58 64-byte secrets. `signMessage` is still tweetnacl detached. User-visible flow, pending, storage, and the Wallet Standard surface match 0.19.0. Direct dependencies no longer include web3.js or `@solana/compat`.

## 0.19.0 — 2026-10-07

Sign approval: static decode of common programs (System Transfer, Compute Budget limit and price, Token and Token-2022 Transfer and TransferChecked, ATA Create, Memo UTF-8). Everything else stays short accounts plus hex. Expected-delta rows add a Solana Explorer Transaction Inspector link (message base64, `cluster` from settings). Retry and Explorer are 34px filled buttons. Decode and the URL stay in the service worker and are not written to `chrome.storage`. No new package.

## 0.18.0 — 2026-10-07

Home Activity lists up to the 20 most recent transactions for the current account's exposed address on the current cluster. Mainnet with a parseable Helius key uses parsed history (sent, received, swap, transaction). Otherwise a coarse `getSignaturesForAddress` list. One row is one transaction. The row-end icon opens Solscan in a new tab (`cluster=devnet` on devnet). The query runs in the service worker. History is not stored in `chrome.storage`.

## 0.17.0 — 2026-10-07

Wallet Standard `solana:signAndSendTransaction` is declared and implemented. The site request still uses a popout. After approve the wallet signs, calls `sendRawTransaction`, and waits for `confirmed`. Confirming holds on Confirmed for 1 second, then the window closes. The signature returns only to the originating tab. `signTransaction` still signs and closes immediately. The `walletSend` host and the return to Home are unchanged. test-web uses the real feature path.

## 0.16.0 — 2026-10-06

Popup React state: the module-level `session`, `bindPopupShell`, and full-tree `bumpUi` on input are gone. Screen drafts are component `useState`. Cross-page scratch and navigation live in App context. Back, leave-and-clear, and the dock follow a lookup table. Behavior matches 0.15.0. No new dependency. The approval shell stays vanilla.

## 0.15.0 — 2026-10-06

Popup is Vite plus React function components (`createRoot`, `App`, `PopupMarkup`). Behavior matches 0.14.0. Added `react`, `react-dom`, and `@vitejs/plugin-react`. `@types/react` and `@types/react-dom` are devDependencies because the React 19.3 packages on npm did not ship TypeScript types. Service worker, content, inject, popout, and the approval shell stay vanilla. `mountApprovalShell` is unchanged. Command strings and storage keys are unchanged.

## 0.14.0 — 2026-10-05

Source directories. User-visible behavior matches 0.13.0. The service worker is split into `messaging`, `session`, `storage`, `pending`, `simulate`, `send`, `home-tokens`, `handlers`, and `wallet`. `wallet-handlers.ts` is `wallet-dispatch.ts` and only routes commands. Popup screens live in `home`, `send`, `accounts`, `settings`, and `onboarding`. Small helpers live in `lib`. The approval shell extracted formatters and the simulate notice card that do not read module state. Message names, storage keys, CSS, and HTML are unchanged. No new dependency.

## 0.13.0 — 2026-10-05

Approval host: `walletSend` runs inside the popup shell (`uiHost: popup`). `beginSend` no longer opens a popout. Site `connect`, `signMessage`, and `signTransaction` still use a popout. Shared approval UI is `wallet/src/approval/shell.ts`. Wallet send: after approve, a full-page Confirming spinner becomes Confirmed on chain `confirmed`, then returns Home and refreshes after about 0.5s. The service worker emits `walletSendSettled` immediately and does not sleep. `signTransaction` approve still closes at once. New `ui.abortPending` (closing the popup or leaving the approval view means reject). A sidebar host is only reserved in the contract.

## 0.12.0 — 2026-10-05

Token detail and single-signer send. A Home holdings row opens detail. A signing account fills amount and address, then `wallet.beginSend` builds an unsigned transfer and opens the existing sign popout (`walletSend`). After approve the wallet broadcasts and waits for `confirmed` (then about 500ms before close). The popup returns to Tokens and refreshes. Holdings rows carry `decimals` and the SPL `tokenProgram`. The send page shows balance and 50% / Max shortcuts. Leaving the page or switching accounts clears the form. dApp `signTransaction` still only signs. Combined and watch-only have no Send.

## 0.11.0 — 2026-10-04

Unsigned `signTransaction` can change CU limit and price (Compute Budget instructions are replaced, not appended). Approve signs `workingTx`. A signed transaction's instructions are not edited. A fee card shows signature fee plus priority fee. Changing CU requires the apply icon. Approve is disabled while dirty. Settings **Default CU price** ships at 25000. Each instruction row lists short accounts and data hex. The sign popout pins the top and bottom bars and scrolls the middle. `connect` and `signMessage` are unchanged.

## 0.10.1 — 2026-10-04

`ui.simulatePendingTx` calls JSON-RPC `simulateTransaction` and diffs `preBalances` / `postBalances` / `preTokenBalances` / `postTokenBalances` for the frozen signing account. It no longer calls `getMultipleAccounts` or passes `accounts.addresses`. Fee prefers `value.fee`. Assumes current Helius / Agave. Missing fields mean the transaction cannot be simulated.

## 0.10.0 — 2026-10-04

`signTransaction` popout: the stage is the signing account's expected SOL and SPL deltas from service-worker `ui.simulatePendingTx`. "Expected to fail" or "Cannot simulate" sits above the deltas. Transaction details start collapsed and instruction rows trust only the service worker. While locked, the request stays pending and the window still opens (same as 0.9.0 signMessage). Enqueue freezes `signAccountId`. Approve only signs. If the transaction cannot be deserialized, approve is disabled and a forced approve returns `INVALID_TRANSACTION`. test-web adds a sign entry expected to fail simulation. `connect` and `signMessage` popouts stay on 0.8.0 / 0.9.0.

## 0.9.0 — 2026-10-04

`signMessage` popout: site, frozen account widget, UTF-8 message payload or raw binary hex. A transaction message detected by the SDK shows only "Cannot sign a transaction as a message." and is never signed (reject, close, or a mistaken approve returns `SIGN_MESSAGE_LOOKS_LIKE_TRANSACTION`). While locked, the request stays pending and the window opens. The popout unlocks with a class-B field and no dock. After unlock in this window, approve holds 700ms. Enqueue writes `signAccountId` and `messageLooksLikeTx` (service-worker map only). `connect` and `signTransaction` popouts keep the JSON layout. The popup lock screen matches HOW. Popup and popout text fields focus with `--accent`. test-web adds UTF-8, binary, and transaction-as-message sign entries.

## 0.8.0 — 2026-10-03

Settings can change the wallet password. `wallet.changeVaultPassword` unlocks `airwave.vault.v1` with the current password, re-encrypts with a new salt, writes it back, and replaces the session working key (the old session blob is deleted before the vault write). Settings is a four-row hub (network as two radios, RPC as Devnet and Mainnet cards, API keys labeled with a `‧‧‧‧‧‧` mask, wallet password on its own page). Create, unlock, reveal, and change-password use a masked `type="text"`. `type="password"` and `current-password` / `new-password` are forbidden. There is no forgot-password flow.

## 0.7.0 — 2026-10-03

Home holdings no longer use Helius DAS `getAssetsByOwner`. On mainnet, when the Helius URL has a parseable `api-key` (or `apiKey`), SPL uses Helius Wallet API `GET /v1/wallet/{wallet}/balances` (`showNfts=false`, pages in series). Native SOL and wSOL still split on `rpcUrl` (`getBalance` plus wrapped-mint token accounts). `native-sol` is always first. wSOL, when present, is second (Wrapped SOL / wSOL). Otherwise the whole table uses `rpcUrl`: `getBalance` plus legacy Token and Token-2022 `getParsedTokenAccountsByOwner`, dropping SPL with `decimals === 0`. Mainnet Jupiter Tokens v2 may override other mints' name, symbol, https icon, and USD. SOL and wSOL names are fixed. Devnet does not call the Wallet API or Jupiter. Combined accounts sum a bounded `usdTotal` across owners and rewrite `usdLabel`.

## 0.6.0 — 2026-10-03

Mnemonic import: English BIP39 12 or 24 words, phantom / CLI / custom path, preview of public keys at index 0–19 (three words per row), pick one row to write a signing account. Add splits into Create mnemonic wallet and Create burner wallet. The mnemonic wallet is one screen: name, 12 words, and address. Create is what writes the vault (phantom index 0). Leaving does not write and does not store the mnemonic. A burner is still a random key and can be revealed later. Secret-key import is unchanged.

## 0.5.0 — 2026-10-02

Combined accounts: `AccountMeta` is a discriminated union (signing, read-only, combined). Subs are always at least 1. A connection binds the combined id and exposes the main public key. Changing main sends `account-changed` to connected origins (targeted). Signing resolves the main address to a signing row id. Watch-only and a missing row are checked before lock. Home `getHomeTokens` sums subs in series over DAS or RPC and attaches `members` for the expand row. Popup plan A: Add → Combined form (paste an address or check local accounts) and Manage (check local accounts to add or remove members, switch the current wallet). The unlock working key is mirrored to `chrome.storage.session` (the password is not stored). After the service worker is collected the wallet stays unlocked until Lock or the browser closes. Reveal still asks for the password again. The first screen after install sets a password and creates the vault. Generate, import, and watch assume the vault exists. They do not create a vault or ask for a password mid-flow. An error toast clears on navigation and disappears after about 4 seconds (click to dismiss). Page-level primary actions stick to the popup shell bottom (flex, not inside content scroll, not floating or sticky). Settings: RPC lists per cluster, autosave, and in-row icons to add and delete.

## 0.4.0 — 2026-10-01

Home token holdings are queried by the service worker: optional Helius DAS (name, icon, floor) or `rpcUrl` fallback. Mainnet Jupiter Tokens v2 search only fills the verified check and organic score, and overrides USD when `usdPrice` is present. Keyless is 0.5 rps. A portal key uses Free 1 rps. Price v3 is not called. The app icon is stacked air waves (`wallet/public/icon{16,32,48,128}.png`). The connect popout no longer shows `silent` JSON. test-web subscribes to `change` once. `connect` does not re-emit `change` when the public key is unchanged.

## 0.3.0 — 2026-10-01

Popup plan A: a 384px shell, mini-wallet top bar, Menu, Home Token / Activity (Activity empty), token cards (RPC legacy SPL, same mint summed, zero SPL filtered, USD "—"). Accounts, Rename, Manage, and Add are full pages. `wallet.exportAccountSecret` is the reveal flow. After lock only `#locked` shows. Settings and Connected sites keep the 0.2.0 capabilities.

## 0.2.0 — 2026-10-01

Account rename, delete, and read-only watch accounts. Popup home token list (SOL fixed first, plus legacy SPL; visible while locked). Wallet Standard `disconnect` and popup connected-site management. `test-web` Disconnect regression.

## 0.1.0 — 2026-10-01

Minimal Solana Chrome wallet MVP: `wallet/` extension plus `test-web/` manual dApp. Wallet Standard connect, signMessage, and signTransaction. Service-worker pending hub, password-boxed vault, popout approval. The user finished an unpacked Chrome load and a test-web hand check.
