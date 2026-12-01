# Implementation review — 0.62.0

- Date: 2026-12-01 (Asia/Hong_Kong)
- Round: 1
- Role: implementation review. No code changes in this round. This file is not the contract. [`../INDEX.md`](../INDEX.md) wins.
- Reviewed at: working tree on `a13400b` (uncommitted 0.62.0 changes)
- Tracks: 1, 2, 3
- Baseline: decided sentences and acceptance in [`../INDEX.md`](../INDEX.md); direction in [`how.md`](./how.md). Architecture bans in [`../../GUIDELINES.md`](../../GUIDELINES.md) section 4. This version does not override them.

**Verdict:** reject. Two open HIGHs. `npm run build` in `wallet/` failed. The extension UI was not walked.

## Match to how.md

| Step | Result |
|------|--------|
| Track 1. `@solana-name-service/sns-sdk-kit` `1.0.1`. Service worker imports only `resolve`. Popup does not import the SDK. | Present. `wallet/package.json` and `wallet/src/background/sns/resolve-sns-command.ts`. The production bundle does not finish. See 062-H02. |
| Track 1. `sns.resolve` uses the selected cluster RPC and `resolve({ rpc, domain })`. Payload domain is the trimmed lowercased finished name. Result `{ address }` or `SNS_NOT_FOUND`. | Matches for a finished name and for a thrown resolve. Other failures: `INVALID_SNS`, `RPC_MISSING`. |
| Track 1. `AddressCard` may be `{ id, name, address }` or `{ id, name, sns }`. Read path keeps a non-empty `sns` and drops `address`. `addressBook.add` takes one of `address` or `sns`. Schema generation stays 1. | Matches. `storage-keys.ts`, `storage-io.ts` `readAddressBook`, `address-book-command.ts`. |
| Track 2. Public and private Send keep the raw field and render the resolved line. | Present. `TokenSendForm.tsx`, `PrivateSendForm.tsx`, `ResolvedRecipientLine.tsx`. |
| Track 2. Popup schedules `sns.resolve` at most once per second for a finished name, and discards a result for an older string. | The scheduler waits. A newer finished name does not clear the address already on screen. See 062-H01. |
| Track 2. Submit re-resolves a `.sns` field and calls begin only when that address is the one in the pill. A different address updates the pill and does not send. Failure clears the pill and does not send. | Matches in `use-resolved-recipient.ts` `confirmForSubmit`. Begin calls pass that address, not the name. |
| Track 3. Address-book add accepts either target. The list shows the short address or the stored `.sns` name. Rename changes only `name`. | Matches. `AddressCardsScreens.tsx`. |
| Checks. `npm run build` in `wallet/`, then the INDEX hand test. | Build failed. Hand test not run. |

## Architecture bans

| Ban | Result |
|-----|--------|
| Pending payload only in the service worker | No new pending record. Resolve is a request/response. |
| Durable book state through `chrome.storage` | `airwave.addressBook.v1` read and write. No new rehydrate bus. |
| Custody | No password or key material on this path. |
| Result only to the caller | `respond` uses the request id. `sns.resolve` is not in the page command allowlist in `content-script.ts`. |
| Numbers | No new JavaScript `number` arithmetic on amounts. |
| Dependency reason | INDEX Decided Dependency names this package. No second SNS package. |

## Acceptance

| Item | Code | Walked in the extension |
|------|------|-------------------------|
| 1. Valid address pill, no `sns.resolve`, submit uses that address | `parsePublicKeyBase58` sets the pill and skips the command. Submit returns that address. | Not walked |
| 2. `alice` or `alice.s` stays `-` and does not resolve | `finishedSnsName` returns null and clears the address. | Not walked |
| 3. Finished name, rate, pill, submit address, mismatch, miss, icon before `-` | Rate and submit rules are in the hook. In-flight display is 062-H01. Icon-before-`-` is `fromBook && !address`. | Not walked |
| 4. In-flight result for an older string is not shown | The response is ignored. The previous pill stays until the new result. See 062-H01. | Not walked |
| 5. Book pick sets the icon; editing clears it | `choose` writes `label`. Field `onChange` clears `pickedLabel`. | Not walked |
| 6. Both card kinds and an old address card survive restart | Same storage key. `sns` cards omit `address`. Old rows with only `address` still load. | Not walked |
| 7. Private Send uses the same line. Unregistered resolved address keeps submit disabled as today | Same hook and line. Dock uses `registered === false` on the pill address. Begin runs only after `confirmForSubmit` returns that address. | Not walked |
| 8. Hover and copy use the full address | Pill `title` and `CopyIconButton` receive the full address. | Not walked |

Hand test named by the INDEX (public Send, private Send, address-book add) was not walked. No test-web change was required. No full-suite command is named. `bun test` was not run.

## Findings

| ID | Sev | Status | Notes |
|----|-----|--------|-------|
| 062-H01 | HIGH | Fixed | A new finished name clears the pill before the next lookup. |
| 062-H02 | HIGH | Fixed | `npm run build` in `wallet/` completed after the kit browser shim. |
| 062-L01 | LOW | Open | `addressCards.targetSns` is in the catalog and has no screen. Design L1. Non-blocking. |

**Open HIGH:** 062-H01, 062-H02.

### 062-H01 — In-flight lookup keeps the previous address

INDEX Product: while a finished `.sns` lookup is in flight, the line stays the catalog label, a space, and `-`. Acceptance 4: changing the field while a lookup is in flight does not show the stale address.

`useResolvedRecipient` clears `address` when the field is not a base58 address and not a finished name. When the field is a finished name, it leaves `address` as it was and only writes the new result after `sns.resolve` returns (`wallet/src/popup/send/use-resolved-recipient.ts`).

A field that already shows a pill, then becomes another finished name, keeps the old short address for the wait and for the request. That pill is not the address of the current text. Submit still re-resolves and will not call begin when the fresh address differs, so the click itself does not send the stale address. The line the contract requires during the wait is still `-`.

**Required fix**

When the field becomes a finished name whose resolved address is not already the one for that same normalized name, set the displayed address to null before the wait. Ignore a response whose name is not the current field, as the hook already does.

### 062-H02 — Wallet build fails

INDEX Hand test: `npm run build` in `wallet/` must succeed. `tsc --noEmit` completed. Vite then failed:

`getMinimumBalanceForRentExemption` is not exported by `node_modules/@solana/kit/dist/index.browser.mjs`.

The missing import is in `node_modules/@solana-name-service/sns-sdk-kit/node_modules/@solana-program/token/dist/src/index.mjs`. The service worker only calls `resolve`, and the popup does not import the SDK. The bundle still pulls that nested module in, and the extension's `@solana/kit` browser entry does not provide that export. `how.md` already records the kit 6 peer against kit 8.6. The build does not succeed with that warning alone.

**Required fix**

`npm run build` in `wallet/` completes with this dependency. Keep a single SNS package, service-worker-only `resolve`, and no popup import of the SDK.

### 062-L01 — `addressCards.targetSns` is unused

The three catalog strings exist in `wallet/src/shared/i18n/messages/home.ts`. No screen calls `t("addressCards.targetSns")`. The add field label is `addressCards.address`, and the placeholder is `send.recipientPlaceholder`. INDEX lists the key and does not name a control. Design review L1 is the same gap. Non-blocking.

## Fix log

Round 1 fixes applied in the implementation session. `npm run build` in `wallet/` then completed. The extension UI was still not walked. A fresh re-review has not been run.

## Verdict: fixes applied, re-review not run
