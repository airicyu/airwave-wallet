# 0.62.0 how

Direction only. The requirement is [INDEX.md](../INDEX.md).

## Track 1

- Add `@solana-name-service/sns-sdk-kit` `1.0.1` in `wallet/`. Its peer is `@solana/kit` 6; the extension stays on kit 8.6 and bun reports that peer warning. The service worker imports only `resolve`.
- `sns.resolve` in the service worker uses the selected cluster RPC and `resolve({ rpc, domain })`.
- `AddressCard` gains optional `sns`. Read path treats a non-empty `sns` as the target and ignores `address` for send.
- `addressBook.add` takes one of `address` or `sns`.

## Track 2

- `TokenSendForm` and `PrivateSendForm` keep the raw field and render the resolved line from the approved demo.
- The popup schedules `sns.resolve` at most once per second for a finished name.
- Submit re-resolves a `.sns` field. It sends only when that address is the one in the pill. A different address updates the pill and does not send on that click.

## Track 3

- Address-book add accepts either target. The list shows the short address or the `.sns` name.

## Checks

`npm run build` in `wallet/`. Then the INDEX hand test.
