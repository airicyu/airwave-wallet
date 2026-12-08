# How 0.64.1 resolves `.sns`

## Remove

- `wallet/package.json` dependency `@solana-name-service/sns-sdk-kit`.
- `wallet/src/background/sns/kit-browser-shim.ts`.
- The `sns-kit-browser-shim` plugin in `wallet/vite.config.ts`.
- Run `bun install` in `wallet/` so `wallet/bun.lock` drops the package.

## Track 1

## Call

`wallet/src/background/sns/resolve-sns-command.ts` keeps `handleResolveSns`.

1. Read `domain` through `finishedSnsName`. Invalid names return `INVALID_SNS`.
2. `readSettings()`. Missing `rpcUrl` returns `RPC_MISSING`. Do not use the URL.
3. `fetch("https://sdk-proxy-v2.sns.id/resolve/" + domain)`. No query. The domain is already a single `name.sns` token from `finishedSnsName`, so it is not concatenated from raw popup text beyond that check.
4. If `response.ok` is false, return `SNS_NOT_FOUND` and do not parse the body as a success envelope.
5. Parse JSON. Success is `s === "ok"` and `isAddress(result)` from `@solana/kit`. Return `{ address: result }`.
6. Anything else, including `fetch` rejection, returns `SNS_NOT_FOUND`.

Put the envelope check in `wallet/src/background/sns/sns-proxy.ts` so the test does not call the network. The command file performs `fetch`.

## Test

`wallet/src/background/sns/sns-proxy.test.ts` feeds the parser: ok plus a real-shaped base58 address; `s: "error"`; a non-address `result`; non-object JSON. No HTTP.

## Batch pick

`wallet/src/popup/state/usePopupNavigation.ts` clears the batch draft when the next view is `batch-send-pick` and the current view is not `batch-send`, and when the current view is `send-pick` and the next view is outside the batch flow. `wallet/src/popup/approval/ApprovalHost.tsx` clears the draft when a wallet-send approval succeeds without a multi-transaction batch session.

## Note

Update the first paragraph of `test/e2e/scenarios/19-send-sns-resolve-blocked.md` so it no longer says the SDK calls the selected RPC. The scenario stays blocked.
