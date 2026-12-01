# 0.62.0 — SNS `.sns` recipient

- **Status:** `shipped`
- **Parent:** [0.61.0](../0.61.0/INDEX.md) is shipped. Wallet-driven auto-approval stays as it is.
- **Layout:** [send-recipient-sns-ux.html](../../design-demos/unversioned/send-recipient-sns-ux.html), approved 2026-12-01. This file wins when it names a control.
- **This file is the requirement.** [docs/how.md](./docs/how.md) is direction only. Do not implement `wallet/src` until status is `in progress`.

## Product

Public Send and private Send accept a Solana address or one `.sns` name as the recipient. The address book can store either as the target. `.sol` is out.

The recipient field keeps the raw text. Under it, one line starts with `send.resolvedTarget` from the active catalog. The zh-Hant value matches the approved demo. Nothing sits to the left of that label. The label's position does not move.

- Empty text, a partial address, a partial name, or a `.sns` name that does not resolve: the line is the catalog label, a space, then `-`. The form cannot submit.
- A string `isAddress` accepts: the line shows a light-blue pill with the first 4 and last 4 characters. No SNS lookup.
- A finished `name.sns`: the service worker resolves it. The pill shows that short address. The name is not repeated on the line. While the lookup is in flight, the line stays `對象地址 : -` and submit stays disabled.
- Hovering the short address shows the full address. A copy control on the pill copies the full address.
- The book icon sits immediately before the pill, or immediately before `-`, when the field matches an address-book target. A match is a finished `.sns` name equal to a card's `sns`, or a base58 address equal to a card's `address`. Typing, pasting, and picking all use that match. A partial string has no icon.
- Submit resolves a `.sns` field again and sends to that address. The chain recipient is never the name string.

Lookups of a finished `.sns` name run at most once per second in the popup, always with the latest field text. A result for an older string is discarded. Partial text does not call the resolver.

## Strings

Do not hard-code one language into the screen. Keys:

| Key | zh-Hant | zh-Hans | en |
|-----|---------|---------|-----|
| `send.resolvedTarget` | 對象地址 : | 对象地址 : | Address : |
| `send.recipientPlaceholder` | 地址或 name.sns | 地址或 name.sns | Address or name.sns |
| `addressCards.targetSns` | .sns 名稱 | .sns 名称 | .sns name |

The dash after an unresolved label is the character `-`, not a translated sentence.

## Decided

| Topic | Decision |
|-------|----------|
| Names | Trim, then lowercase, then test `^[a-z0-9-]{1,32}\.sns$`. Resolve and address-book storage use that same string. `.sol` is not resolved. |
| Resolver | New command `sns.resolve`. Payload `{ domain: string }`. The service worker calls `@solana-name-service/sns-sdk-kit` `resolve` with the RPC client already used for the selected cluster. Result `{ address: string }` or error `SNS_NOT_FOUND`. The popup does not import the SDK. |
| Dependency | Add `@solana-name-service/sns-sdk-kit`. Reason: official `.sns` resolve on the existing `@solana/kit` RPC client. No other SNS package. |
| Rate | The popup waits so a resolve command fires at most once per second while the field is a finished name. The service worker does not add a second limiter. |
| Submit | Public `wallet.beginSend` and private `wallet.beginPrivateSend` still receive a base58 address. For a `.sns` field, submit resolves again. If that address equals the address in the pill, submit uses it. If it differs, the pill updates to the new short address and this click does not submit. If resolve fails, the line returns to `對象地址 : -` and this click does not submit. Private Send still runs the existing registered-recipient check on the address that submit uses. |
| Book record | `airwave.addressBook.v1` stays. A card is `{ id, name, address }` or `{ id, name, sns }`. `sns` is the stored name with `.sns`. Old cards have no `sns` and stay address targets. Do not bump `airwave.schemaGeneration`. Do not write the resolved address onto an `sns` card. |
| Book add | `addressBook.add` accepts `address` or `sns`, not both. Invalid input returns `INVALID_ADDRESS` or `INVALID_SNS`. Duplicate address or duplicate `sns` string returns `DUPLICATE_ADDRESS`. |
| Book list | An address card shows the short address. An `sns` card shows the stored name. Rename still changes only `name`. |
| Send pick | Choosing a card fills the recipient with `address` or `sns` and sets the book icon. |
| Icon | The book icon sits immediately before the pill, or immediately before `-` when the field matches a stored target that has not resolved. Typing or pasting that target shows the icon. The gap between the label and that group is 14px. The label does not move when the icon appears. |
| Pill | Light blue `#d7e9f8`, text `#16324d`. Short address, then the copy icon. The whole pill copies the full address. Hovering the pill shows the full address. No box around the whole line. |
| Failure copy | No "name not found" sentence. The line stays `對象地址 : -`. |

## Out of scope

- `.sol`, `safeResolve`, register, renew, transfer, reverse lookup, `.eth`
- Saving a typed resolution into the address book automatically
- Changing wallet-driven auto-approval, private note selection, or the approval shell
- A storage generation migration

## Acceptance

1. Paste a valid address on public Send. The pill shows first 4 and last 4 without a network SNS call. Submit uses that address.
2. Type `alice` or `alice.s`. The line stays `對象地址 : -` and no `sns.resolve` runs.
3. Enter `name.sns` that resolves. Within one second at most one `sns.resolve` runs. The pill shows the short resolved address. Submit uses that address, not the name. If submit-time resolve returns a different address, the pill updates and that click does not send. Enter a name that does not resolve. The line stays `對象地址 : -` and submit stays disabled. A picked `.sns` card that does not resolve shows the book icon before `-`.
4. Change the field while a lookup is in flight. The stale address is not shown.
5. Pick, type, or paste an address-book address or `.sns` name. The icon appears. Change the field away from that stored target and the icon disappears.
6. Add both kinds of card. Restart the extension. Both remain. An old address-only card still loads.
7. Private Send shows the same recipient line. A resolved `.sns` recipient must be a registered private recipient or submit stays disabled as it does today for an unregistered address.
8. Hover shows the full address. Copy writes the full address.

## Hand test

- Popup public Send and private Send, plus the address-book add screen.
- No test-web change. No full-suite test command. `wallet` build (`npm run build` in `wallet/`) must succeed.

## Tracks

1. `sns.resolve`, address-book record and add command, catalogs.
2. Public Send and private Send recipient line.
3. Address-book add and list for an `sns` target.
