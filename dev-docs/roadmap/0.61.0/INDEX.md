# 0.61.0 — Wallet-driven changes confirm

- **Status:** `shipped`
- **Parent:** [0.60.0](../0.60.0/INDEX.md) is shipped. This version does not change Token-2022 Scaled UI Amount display.
- **Changelog:** [`changelog.md`](../../../changelog.md) under `0.61.0`
- **This file is the requirement.** [docs/how.md](./docs/how.md) is direction only. The concept demo at [wallet-driven-confirm-ux.html](../../design-demos/0.61.0/wallet-driven-confirm-ux.html) wins on screen layout when this file does not name a control. Do not implement `wallet/src` until the user asks.

## Product

A setting, wallet-driven transaction auto-approval, defaults to on. It applies only to wallet-driven operations that already open the transaction-approval screen: public Send, Shield, Unshield, private Send, Register, and Merge of 52 notes or fewer.

The Send form already collects the amount and the recipient. With the setting on, the form button builds the transaction, the wallet signs and submits it, and the UI goes straight to the existing confirming spinner. It does not show the transaction-approval screen. Shield, Unshield, private Send, Register, and a small Merge do the same from their own forms. With the setting off, those operations keep today’s approval screen. The only change on that screen is the heading (Confirm send, Confirm shield, Confirm unshield, Confirm private send, Confirm register, Confirm merge). Site and dApp requests stay Sign transaction.

The setting lives in Settings, as a new row between Transaction fee and Wallet lock. The row label key is `settings.hub.txApproval` and the page title key is `nav.settingsTxApproval`: zh-Hant 交易確認, zh-Hans 交易确认, en Transaction approval. Its summary uses the existing On / Off strings, and the default summary is On. The page has one switch, `settings.txApproval.auto`: zh-Hant 錢包發起的交易自動確認, zh-Hans 钱包发起的交易自动确认, en Wallet-driven transaction auto approval. Help text is `settings.txApproval.autoHelp` in the same three catalogs. The switch defaults to on. Do not hard-code one language into the screen.

Close-empty, including a one-transaction plan and a multi-transaction plan, keeps its current confirm. Merge of 53 or more notes keeps its current in-form batch summary. Neither path uses transaction approval. The setting does not change them.

## Docs

1. This file
2. [docs/reasoning.md](./docs/reasoning.md)
3. [docs/how.md](./docs/how.md)
4. Concept demo: [wallet-driven-confirm-ux.html](../../design-demos/0.61.0/wallet-driven-confirm-ux.html)
5. [HANDOFF.md](./HANDOFF.md) — proposal and demo are for review; implementation waits for the user

## Current path (0.60.0)

These in-wallet actions already build a transaction in the service worker, then enqueue `walletSend` with origin `airwave:wallet` and open the normal sign-approval shell (title “Sign transaction”, Site row showing “Airwave”, buttons Reject / Approve):

- Public Send (`wallet.beginSend`)
- Shield (`wallet.beginShield`)
- Unshield (`wallet.beginUnshield`)
- Private Send (`wallet.beginPrivateSend`)
- Register (`wallet.privacyRegister`)
- Merge of 52 notes or fewer (`wallet.beginMerge`)

Two wallet-driven paths do **not** use that shell today, and must not be left on a mixed model:

- Close empty token accounts: pick → a thinner `CloseEmptyConfirmScreen` (reclaim total, fee card, account groups) → `wallet.commitCloseEmpty` signs and broadcasts immediately. There is no approval expected-changes card, no inspector, and no Sign AI.
- Merge of 53 or more notes: a thinner in-form batch summary → `wallet.finishMergeBatch` signs and broadcasts all built transactions. There is no shared inspector body.

Reject of a `walletSend` confirm already returns to the form that started it, with field values kept. Success already goes through the existing confirming, then confirmed, then Home (or the current Register return: Shield form or the private-balance tab).

## Decided

The Product section above is the requirement. Rows in the table below that describe a new confirm sheet, Review labels, or a change to batch close-empty or batch Merge are withdrawn.

| Topic | Decision |
|-------|----------|
| Split | Two paths. Wallet-driven transactions use a shared changes-confirm step. Site / dApp / Wallet Standard / test-web `signTransaction` and `signAndSendTransaction` keep submit-tx-for-approval (site chrome, “Sign transaction”, Reject / Approve, existing Sign AI and risk behavior). |
| Framing | Wallet-driven title is the action: Confirm send, Confirm reclaim, Confirm shield, Confirm unshield, Confirm private send, Confirm register, Confirm merge. Primary button is Confirm. Secondary is Back. Do not use Approve, and do not show a Site row or an “Airwave” site origin, as if a site asked. |
| Body | Reuse the existing approval expected-changes card, retry / inspector tools, fee / CU card, transaction details, and Sign AI slot at the same density. Do not invent a thinner confirm sheet. INDEX names behavior; the demo wins on layout when this file is silent. |
| Flow | The user finishes the form or selection. The first form button builds the transaction; it does not broadcast. The confirm shows the built changes, then Confirm signs and broadcasts. |
| Form primary | Send, Shield, Unshield, private Send, and Merge (the build step) use **Review**. Close-empty pick stays **Next**, then opens the shared confirm (not the old thinner confirm). Register stays **Register** on the unregistered surface; that button builds the register transaction and opens Confirm register. |
| Back | Back (or leaving the confirm view) aborts the pending request or plan, signs nothing, and returns to the form or pick with values or selection kept. This matches current Send / privacy reject return, with Back instead of Reject. |
| After Confirm | Existing wallet-send confirming, then confirmed, then the current success exit (Home Tokens, or Register’s return to Shield or the private tab). Close-empty still shows its result counts after a multi-tx wave finishes. |
| In scope | Public Send, close empty token accounts / reclaim SOL, Shield, Unshield, private Send, Register, and Merge UTXO (one transaction and the 53-note batch). |
| Private amounts | Wallet-driven Shield, Unshield, private Send, and Merge must show the private balance change on the expected-changes card. Public simulate deltas alone are not enough; 0.59.0 left that amount off the approval screen. This is an enrichment of the same card, not a second sheet. |
| Recipient | For public Send and private Send, the expected-changes card also shows the actual recipient (address-book name when the form had one, plus the short address). Unshield has no recipient. |
| Multi-tx | Close-empty plans and Merge of 53+ notes use the same confirm sheet, once for the whole wave. They do not enqueue `walletSend`. The shell loads the service-worker plan or batch by its existing in-memory id. The expected-changes card shows the built wave totals (close-empty: SOL reclaim and the plan fee; Merge: the private amount being merged, plus fees), not one `ui.simulatePendingTx` of a single pending payload. Transaction details list each built transaction and each one has an inspector. Cluster-mismatch and the other rules that already disable Approve run on every built transaction in the wave; any one of them disables Confirm. Sign AI, when settings enable it, uses the existing Sign AI slot for that wave. Confirm signs and broadcasts every remaining unsigned transaction in that plan, with the same close-empty failure isolation and the same merge “sign none until Confirm” rule as today. |
| Auto-sign | Forbidden. The first form tap is not enough. Close-empty and large Merge no longer sign on their thinner Confirm surfaces. |
| Shell | Popup stays the default Chrome toolbar size (about 422×600). Do not stretch or fullscreen the toolbar popup. Side panel stays the side panel; do not open the side panel or popout as a tab. Wallet-driven confirm stays in the current shell (popup or side panel), as `walletSend` already does. |
| Pending | Pending remains in service-worker memory. Do not persist pending payloads in `chrome.storage`. |
| Android | Out of scope. The Android app should later share this confirm model (the app must not keep first-tap auto-sign). |

## Requirements

### Shared confirm sheet

The confirm is one sheet used by every in-scope wallet-driven action.

- Top bar keeps the existing approval account chip (name and copy). There is no Site row.
- The page title is the action title in the table above.
- The body is the current sign-transaction body: Sign AI when settings enable it, expected changes with retry and inspector, fee card, and collapsed transaction details.
- The Jupiter / verified green shield sits left of the token icon, not beside the name, matching Home and the current approval delta rows.
- Token amounts use the same display rules as 0.60.0 (Scaled UI Amount when the mint has that extension; chain amounts stay raw).
- Dock: Back and Confirm. Confirm is disabled until the built transaction can be signed (wallet unlocked, simulation or cluster rules that already disable Approve still disable Confirm). A cluster-mismatch strip still disables Confirm.
- For `walletSend` actions, Confirming and confirmed states reuse the existing send-status screens (titles Confirming and Confirmed). Close-empty keeps its own sending and result screens, as its section below says.

### Public Send

The Send form is unchanged except the dock label becomes Review. Review calls `wallet.beginSend` as today (build, then enqueue). The confirm title is Confirm send. Expected changes show the signer’s token and SOL deltas, the recipient row, and the fee. Back returns to the Send form with amount, recipient, and picked label kept.

### Close empty token accounts

The pick screen is unchanged (Next still runs `wallet.planCloseEmpty`). After a plan is ready, open the shared confirm titled Confirm reclaim. Do not keep `CloseEmptyConfirmScreen` as the confirm UI. Expected changes show the SOL that will return to the owner or owners, and the fee card shows the plan fee (signature plus priority, as today). Details list the accounts in each built transaction. A plan with two or more transactions is still one confirm. Back returns to the pick screen with the selection kept. Confirm runs the existing commit path and then the existing sending and result screens.

### Shield, Unshield, and private Send

Forms stay as they are, except the dock label becomes Review. Review still builds (including any proof) and enqueues. Titles are Confirm shield, Confirm unshield, and Confirm private send. Expected changes show the public simulate deltas and the private balance change for the mint (Shield: public down, private up; Unshield: private down, public up; private Send: private down at the signer, and the recipient row). Back returns to the matching form with values and UTXO selection kept.

### Register

The Register button still builds one register transaction. It then opens Confirm register on the shared sheet, not the site-approval frame. Expected changes show the public SOL fee or rent change. Back returns to the surface that started Register (private tab or Shield) without signing.

### Merge UTXO

The Merge form stays as it is, except the build-step dock label becomes Review. One transaction (52 notes or fewer) opens Confirm merge on the shared sheet. A batch of 53 or more also opens that same sheet (aggregated changes, per-transaction details and inspector), not the current in-form group list as the confirm UI. Back leaves the selection unchanged and cancels the batch if one was stashed. Confirm signs only after this step.

### Site and dApp approval

No product change. A site-originated `signTransaction` or `signAndSendTransaction` still shows the Site row (copyable origin), title Sign transaction, Reject and Approve, and the current expected-changes, inspector, fee, details, and Sign AI / danger behavior. Connect and sign-message screens are out of scope.

## Acceptance

Hand-test in the unpacked extension on the toolbar popup (about 422×600) and, when a side panel session is open, in the side panel. Do not treat lint or a verbal “looked at the simulator” as a walk.

1. Public Send: enter amount and recipient, press Review, see Confirm send with expected changes, recipient, fee, and an enabled inspector. Press Back; the form is still filled. Press Review again, then Confirm; the wallet signs and broadcasts and shows Confirming, then Confirmed. The first Review does not broadcast.
2. Repeat the confirm sheet for Shield, Unshield, and private Send. Each title matches the action. Private expected-change amounts are visible. Back returns to the form with values kept.
3. Register from the private tab and from Shield: Confirm register appears; Back signs nothing and returns to that surface.
4. Merge of 52 or fewer notes: Confirm merge on the shared sheet, then Confirming, then Confirmed. Merge of 53 or more notes: the same sheet, not the old thin group list; one Confirm covers the wave; success shows Confirming, then Confirmed, then the current Home exit. If a send fails after Confirm and after one or more transactions in that wave have already broadcast, the wallet stops the rest of the wave, leaves those already-broadcast transactions as sent, and shows the existing send-status error. Back cancels and keeps the selection.
5. Close empty: pick accounts, press Next, see Confirm reclaim on the shared sheet (expected SOL change, fee, inspector / per-transaction details). A plan with two transactions is still one confirm. Back returns to the pick with checks kept. Confirm then uses the existing sending and result screens. The old thinner confirm page is gone.
6. From test-web (or a connected site), submit `signTransaction` or `signAndSendTransaction`. The screen still has Site chrome, title Sign transaction, and Approve. It is visually distinct from Confirm send.
7. Toolbar popup stays about 422×600. The side panel confirm does not open as a tab.
8. `npm run typecheck` in `wallet/` passes.

## Dependencies

Counted in this version. The lockfile is `wallet/bun.lock`.

| Package | Version |
|---------|---------|
| `react`, `react-dom` | 19.3.1 |
| `@types/react` | 19.3.3 |
| `@types/chrome` | 0.3.9 |
| `vite` | 8.4.0 |
| `@vitejs/plugin-react` | 6.3.0 |
| `@crxjs/vite-plugin` | 3.0.0 |
| `@solana/kit` | 8.6.0 |
| `@solana/kit-plugin-rpc` | 0.23.0 |
| `@solana-program/compute-budget` | 0.20.0 |
| `@solana-program/system` | 0.16.0 |
| `@solana-program/token` | 0.18.0 |
| `@solana-program/token-2022` | 0.20.1 |

`@vitejs/plugin-react` stays `react()` with no React Compiler. The `document_start` content script stays `src/content/content-script.ts`; renaming it to `*.iife.ts` drops the `?script&module` inject URL. These bumps do not change wallet-driven confirm behavior.

## Popout account chip

Counted in this version. The popout sign-approval account chip lays the avatar, the account name, and the copy button in one row. `wallet/src/popout/styles/chrome.css` gives `.bar-wallet-hit` the same horizontal layout the popup already had.

## Out of scope

- Implementing `wallet/src` or bumping `version.md`, `wallet/package.json`, or `wallet/manifest.config.ts` until the user asks to build this version
- Android app changes (noted only: later work should share this confirm model)
- Chrome Web Store publish
- Changing connect, `signMessage`, `signOffchainMessage`, or `signIn`
- Combined-account Register / Shield / Unshield / private Send / Merge (still a later version, as in 0.59.0)
- Auto-sign, skipping confirm, or a thinner confirm sheet
- Opening the version-delivery design-review subagent gate before the user reviews this proposal and demo

## Still to decide

(none)

## Next

The proposal and the concept demo are ready for the user’s review. Do not implement `wallet/src` and do not run the design-review implementation gate until the user asks.
