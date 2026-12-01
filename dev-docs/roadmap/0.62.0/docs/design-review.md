# Design review — 0.62.0 Airwave Wallet

- Date: 2026-12-01 (Asia/Hong_Kong)
- Round: **3** (rounds 1–2 kept below; do not renumber H1, M1–M4, L1–L3)
- Role: design review (does not edit INDEX / HOW / reasoning / HANDOFF / code; this file is not the contract)
- Baseline: decided sentences and acceptance in [`../INDEX.md`](../INDEX.md); [`how.md`](./how.md) is direction only; [`reasoning.md`](./reasoning.md); [`../HANDOFF.md`](../HANDOFF.md). Upstream idea [`../../backlog/sns-name.md`](../../backlog/sns-name.md) is not a contract. Layout [`../../../design-demos/unversioned/send-recipient-sns-ux.html`](../../../design-demos/unversioned/send-recipient-sns-ux.html) wins only when it names a control and INDEX does not.
- Architecture bans: [`../../GUIDELINES.md`](../../GUIDELINES.md) section 4. This proposal does not override them. `sns.resolve` is a typed command whose result returns to the caller. Pending, custody, inject, and Wallet Standard are unchanged. The address book stays `airwave.addressBook.v1` in `chrome.storage`. The new dependency has a reason in the decided table.
- Current-code sample: `wallet/src/shared/protocol/storage-keys.ts` (`AddressCard`), `wallet/src/background/wallet/commands/address-book-command.ts`, `wallet/src/popup/send/TokenSendForm.tsx`, `wallet/src/popup/send/send-logic.ts`, `wallet/src/popup/privacy/PrivateSendForm.tsx`. Parent version [0.61.0](../../0.61.0/INDEX.md) is shipped and stays out of scope (wallet-driven auto-approval).
- **Verdict (round 3):** no open HIGH. The proposal is feasible. The design gate passes. H1, M1, M2, M3, and M4 are written into the contract. L1 and L2 stay open and are non-blocking.

`sns.resolve` on the service worker, a name-or-address card, and one verification line under the raw field are one product. Tracks 1–3 match that split. Backlog items (`.sol`, `safeResolve`, register, reverse lookup) stay out.

## Findings (this round)

Closed = written into INDEX / HOW / HANDOFF. Open = the contract still diverges. Non-blocking = record only.

### HIGH

#### H1 — Submit can send an address the pill did not show — **closed** (round 2)

Decided Submit says the form resolves a `.sns` field again and sends to that address. Reasoning says the line under the field is the only verification of the address that will be used. Those two sentences diverge when the second `sns.resolve` returns a different address, or an error, after the user has already seen a pill.

That is the send path. A click can call `wallet.beginSend` or `wallet.beginPrivateSend` with an address the pill never showed. Private Send’s registered-recipient check has the same hole if it ran on the pill address and the fresh resolve differs.

Lock this decided sentence:

`Submit calls sns.resolve again when the field is a finished .sns name. wallet.beginSend or wallet.beginPrivateSend runs only when that result is { address } equal to the address on the pill, and, for private Send, that same address is a registered recipient. Any other result does not call begin, and the line becomes 對象地址 : -.`

### MEDIUM

| ID | Status | Basis |
|----|--------|--------|
| M1 | closed | [`how.md`](./how.md) Track 2 says submit passes the latest resolved address and does not say to resolve again. INDEX is the requirement and already requires a second resolve. After H1, Track 2 should say the begin command runs only when the fresh address equals the pill. Round 2: Track 2 now says submit re-resolves and sends only when that address is the one in the pill. |
| M2 | closed | Names match `^[a-z0-9-]{1,32}\.sns$` after trim and lowercase. Product also says lookups use the latest field text, and a card stores that name with `.sns`. A padded or mixed-case field can match the predicate while `domain` and the stored `sns` stay un-normalized, so resolve fails or duplicate detection splits one name in two. Lock: the `domain` argument and the stored `sns` are the trimmed lowercased form; the field still shows the characters the user typed. Round 2: Decided Names says resolve and address-book storage use that trimmed lowercased string. Product still keeps the raw field text. |
| M3 | closed | The book icon is defined only as sitting immediately before the pill. A picked `.sns` card that does not resolve has no pill, so the icon has nowhere to go. Acceptance 5 covers only the success pick. Lock: the icon is shown only in the pill group; an unresolved book pick stays `對象地址 : -` with no icon. Editing the field still clears it. Round 2: the contract chose the other placement. Decided Icon and acceptance 3 put the icon immediately before `-` when a picked `.sns` name has not resolved. The gap is closed; the round-1 lock text is not the requirement. |

### LOW

| ID | Status | Basis |
|----|--------|--------|
| L1 | open | `addressCards.targetSns` has three catalog strings and no decided control. Name the add-screen label that uses it, or drop the key. |
| L2 | open | Tracks have no check that can be run before the next track. The version hand test still covers the finished popup. One line per track is enough (build after Track 1; public and private recipient line after Track 2; add and list after Track 3). |
| L3 | closed | INDEX never says the current send-picked row is removed. Product already keeps the raw field and puts the book mark on the line under it. One decided sentence should say a book pick does not replace the input with the display-name row. Round 2: Product and Send pick say a pick sets the recipient field to the stored target and puts the book icon on the line under it. |

## Acceptance cross-check

| Acceptance sentence | Testable at design level | Gap |
|---------------------|--------------------------|-----|
| 1. Valid address shows a 4+4 pill with no SNS call; submit uses that address. | Yes. Watch the service worker for `sns.resolve` and the begin payload. | None. `isAddress` is the existing `@solana/kit` check; `parsePublicKeyBase58` is that check plus `address()`. |
| 2. `alice` or `alice.s` stays `對象地址 : -` and does not call `sns.resolve`. | Yes. | None. |
| 3. A resolving `name.sns` causes at most one lookup in that second, then a short pill, and submit uses the address. A miss stays `-` and submit stays disabled. A picked unresolved `.sns` card shows the book icon before `-`. A submit-time address that differs updates the pill and does not send. | Yes. | Round 2: H1 and M2 are written. The acceptance line is long but each clause is observable. |
| 4. A newer field value discards an in-flight result. | Yes. Compare the result’s domain to the current field before painting. | None. |
| 5. An address card and an `.sns` card show the icon before the pill; editing clears it. | Yes. Unresolved pick is acceptance 3. | Round 2: M3 closed by the icon-before-`-` sentence. |
| 6. Both card kinds survive an extension restart; an old address-only card still loads. | Yes. Same `airwave.addressBook.v1` key, no schema bump. | None. Current `AddressCard` always has `address`; that is this version’s change, not a conflict. |
| 7. Private Send uses the same line. A resolved `.sns` recipient must be registered or submit stays disabled, as today. | Yes. The check is on the address submit uses, which is the fresh address equal to the pill. | None. |
| 8. Hover shows the full address. Copy writes the full address. | Yes. The demo’s pill `title` and copy control match the decided colors and 14px gap before the pill group. | None. |

Hand test is one popup path (public Send, private Send, address-book add). No test-web change and no full-suite command. `npm run build` in `wallet/` is the named build check. That matches a version that does not touch the dApp.

## Current-code sample

Current code not yet doing this version is not a design HIGH.

- `AddressCard` is `{ id, name, address }`. `addressBook.add` accepts only a base58 address, rejects with `INVALID_ADDRESS`, and treats a duplicate address as `DUPLICATE_ADDRESS`. There is no `sns` field and no `sns.resolve` command. The popup does not import an SNS SDK.
- Public `sendFormValid` / `beginTokenSend` and private `PrivateSendForm` send the trimmed field only when it parses as a base58 address. A `.sns` string cannot submit today. That is the gap this version fills, not a contradiction.
- Choosing a card replaces the input with a `send-picked` row (display name plus `shortAddr` of the stored address). The proposal keeps the raw field and moves the book mark onto the line under it (L3).
- Private Send already disables submit for an unregistered address and shows `privacy.unregisteredRecipient`. The new line does not replace that check.
- Durable book records already use `chrome.storage` key `airwave.addressBook.v1`. No handwritten rehydrate bus is required. No pending payload, password, or Wallet Standard method is involved.

## Fix tracker

| ID | Grade | Status | Where it closes |
|----|-------|--------|-----------------|
| H1 | HIGH | closed | INDEX Decided, Submit. Mismatch updates the pill and does not call begin. Failure returns the line to `-` and does not call begin. |
| M1 | MEDIUM | closed | HOW Track 2 |
| M2 | MEDIUM | closed | INDEX Decided, Names |
| M3 | MEDIUM | closed | INDEX Decided, Icon (icon before `-`; not the round-1 “no icon” sentence) |
| L1 | LOW | open, non-blocking | INDEX Strings, where `addressCards.targetSns` is shown |
| L2 | LOW | open, non-blocking | INDEX Tracks |
| L3 | LOW | closed | INDEX Product and Send pick |
| M4 | MEDIUM | closed | INDEX Product: the line starts with `send.resolvedTarget`. HANDOFF names the same lock. |

## Prior rounds

| Round | Date | Conclusion |
|-------|------|------------|
| initial | 2026-12-01 | Feasible. Gate blocked on H1. M1–M3 should be fixed with it. |
| 2 | 2026-12-01 | Feasible. H1, M1, M2, M3 closed in the contract. Gate blocked on M4. L1 and L2 non-blocking. |
| 3 | 2026-12-01 | Feasible. M4 closed. Gate passes. L1 and L2 non-blocking. |

## Round 2

Reviewed again against the current INDEX decided sentences and acceptance, `docs/how.md`, `docs/reasoning.md`, and `HANDOFF.md`. No code is expected to implement 0.62.0 yet. Current send and address-book code still have no `sns` field and still replace a pick with the `send-picked` row. That is the gap this version fills.

### Closed this round

H1, M1, M2, and M3 are in the contract, not only in HANDOFF.

- **H1 closed.** Decided Submit: begin runs only when the fresh `sns.resolve` address equals the address in the pill. A different address updates the pill and that click does not submit. A failed resolve sets the line back to `-` and that click does not submit. Private Send runs the registered-recipient check on the address that submit uses, which is that equal address. The unseen-address send is closed. The mismatch UI is a pill update, which is the written decision. The round-1 dash-on-any-mismatch sentence is not the requirement.
- **M1 closed.** HOW Track 2 says submit re-resolves and sends only when that address is the one in the pill.
- **M2 closed.** Decided Names: trim, lowercase, then the pattern. Resolve and address-book storage use that string. Product still keeps the raw field text.
- **M3 closed.** Decided Icon and acceptance 3 put the book icon immediately before `-` when a picked `.sns` name has not resolved. Editing the field still clears the icon.
- **L3 closed.** A pick fills the recipient field. It does not replace that field with a display-name row.

HANDOFF “Done this session” names the same four items. Its mismatch summary matches INDEX (no send unless the address is on the pill). It does not restate the icon-before-dash sentence in full; INDEX does.

### Findings (round 2)

#### M4 — Resolved-target label is both one fixed string and three catalog strings — **open**

Product says the line starts with the fixed label `對象地址 :` in every catalog language, and points at Strings. Strings define `send.resolvedTarget` as `對象地址 :` / `对象地址 :` / `Address :`, and say not to hard-code one language. Acceptance quotes only `對象地址 : -`.

Those sentences cannot all be implemented. One reading hard-codes the Traditional Chinese label into English and Simplified Chinese. The other follows the table and then fails a literal reading of Product and acceptance.

Lock one: the label is `send.resolvedTarget` in the active catalog, and acceptance examples in Traditional Chinese are that catalog’s string. The dash stays the character `-`.

#### Still non-blocking

- **L1** — `addressCards.targetSns` still has no decided control on the add screen.
- **L2** — Tracks still have no check that can be run before the next track. HOW Checks stay the wallet build and the version hand test.

No new HIGH. Nothing in the contract is infeasible: one service-worker `sns.resolve`, the existing cluster RPC client, and the named SNS package, with begin still receiving a base58 address.

## Round 3

Reviewed again against the current INDEX, `docs/how.md`, `docs/reasoning.md`, and `HANDOFF.md`. IDs are not renumbered. No code is expected to implement 0.62.0 yet.

### Closed this round

- **M4 closed.** INDEX Product says the line starts with `send.resolvedTarget` from the active catalog, and that the zh-Hant value matches the demo. Strings still define three catalog values and forbid hard-coding one language. Later `對象地址 :` sentences are that zh-Hant catalog string plus the character `-`. HANDOFF states the same lock. HOW does not name a different label. The three-language table and the Product sentence can be implemented together.

H1, M1, M2, and M3 stay closed. Confirmed in the contract, not only in this file:

- **H1.** INDEX Decided Submit: a second resolve sends only when the address equals the pill; a different address updates the pill and that click does not submit; a failed resolve returns the line to `-` and does not submit. HOW Track 2 says the same send rule. HANDOFF names H1.
- **M1.** HOW Track 2: submit re-resolves and sends only when that address is the one in the pill.
- **M2.** INDEX Decided Names: trim, lowercase, then the pattern; resolve and address-book storage use that string. Product keeps the raw field text. HANDOFF names M2.
- **M3.** INDEX Decided Icon and acceptance 3: the book icon sits immediately before `-` when a picked `.sns` name has not resolved. HANDOFF names M3.

### Still non-blocking

- **L1** — `addressCards.targetSns` still has no decided control on the add screen.
- **L2** — Tracks still have no check that can be run before the next track. HOW Checks stay the wallet build and the version hand test.

No new HIGH or MEDIUM. The design is feasible. One service-worker `sns.resolve` on the selected cluster RPC, the named SNS package, and begin commands that still receive a base58 address. Pending, custody, and inject are unchanged. The address book stays `airwave.addressBook.v1`.

## Verdict: proceed
