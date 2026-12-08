# 0.64.1 — SNS resolve via SDK Proxy v2

- **Status:** `shipped`
- **Parent:** [0.62.0](../0.62.0/INDEX.md) added `sns.resolve` through `@solana-name-service/sns-sdk-kit`. [0.64.0](../0.64.0/INDEX.md) is shipped. This patch replaces that resolver. It also clears a leftover Tokens-tab batch selection. It does not change the address book or the batch amount rules.
- **This file is the requirement.** [docs/how.md](./docs/how.md) names the files.

## Product

`sns.resolve` still accepts one finished `.sns` name. Success returns `{ address }`. Failure returns `INVALID_SNS`, `RPC_MISSING`, or `SNS_NOT_FOUND`. The service worker no longer imports `@solana-name-service/sns-sdk-kit`. It calls `GET https://sdk-proxy-v2.sns.id/resolve/<domain>` and reads `{ "s": "ok", "result": "<base58>" }`. The selected cluster RPC is not sent. A wallet with no RPC URL still returns `RPC_MISSING` and does not call the proxy. Public Send, private Send, and batch Send keep the same resolved line and the same submit rule.

Opening the Tokens-tab pick from outside the amount screen starts with nothing selected. Header Back from the amount screen to the pick still keeps the selection and still clears the amount strings. A single-transaction batch send, including one positive leg that uses `wallet.beginSend` and a `beginBatchSend` result of `{ kind: "single" }`, clears the batch draft when that approval succeeds. Leaving the address book for a view that is not the batch amount screen, the batch confirm screen, or send approval also clears that draft.

## Docs

1. This file
2. [docs/reasoning.md](./docs/reasoning.md)
3. [docs/how.md](./docs/how.md)

## Decided

| Topic | Decision |
|-------|----------|
| Resolver | `sns.resolve` stays the only command. Payload `{ domain: string }`. `finishedSnsName` still rejects anything that is not one finished `.sns` name, including `.sol`. The service worker `fetch`es `https://sdk-proxy-v2.sns.id/resolve/` plus that name, with no query string. It does not send `settings.rpcUrl`. |
| RPC gate | When `settings.rpcUrl` is missing, the command still returns `RPC_MISSING` and does not call the proxy. A configured RPC, including `127.0.0.1`, does not change the URL. Lookup uses the proxy's own cluster. |
| Success | `s` is `ok` and `result` is a string that `isAddress` from `@solana/kit` accepts. The response is `{ address: result }`. |
| Failure | If `response.ok` is false, the command returns `SNS_NOT_FOUND` and does not treat the body as success. A network error, JSON that is not that envelope, `s` other than `ok`, or a `result` that is not an address also returns `SNS_NOT_FOUND`. The command does not throw to the popup. |
| Dependency | Remove `@solana-name-service/sns-sdk-kit` from `wallet/package.json` and refresh `wallet/bun.lock`. Delete `wallet/src/background/sns/kit-browser-shim.ts` and the `sns-kit-browser-shim` alias in `wallet/vite.config.ts`. No other SNS package is added. |
| Surfaces | The popup still calls `sns.resolve` and does not fetch the proxy. No new command, storage key, string, or Wallet Standard method. |
| Batch pick | `navigateTo("batch-send-pick")` from any view other than `batch-send` calls `clearBatchDraft()` before the pick reads `selectedIds`. Back from `batch-send` to `batch-send-pick` still calls only `clearBatchAmounts()`. Leaving `send-pick` for a view outside the batch amount, confirm, address book, and send-approval set calls `clearBatchDraft()`. A wallet-send approval success that is not a multi-transaction batch session also calls `clearBatchDraft()` before it leaves the approval. |

## Out of scope

- Registration, `safe-resolve`, and any `rpc` query on the proxy.
- Resolving `.sol`.
- Changing the resolved-line timing, the address book, or which Send screens call `sns.resolve`.
- Pointing the proxy at the selected cluster, including a local validator.
- Unblocking `test/e2e/scenarios/19-send-sns-resolve-blocked.md`. That note is updated so it no longer says the SDK uses the selected RPC. The scenario stays blocked: the standard e2e pass does not call the public proxy.

## Acceptance

1. `wallet/package.json` has no `@solana-name-service/sns-sdk-kit`. `vite.config.ts` has no SNS kit alias. `kit-browser-shim.ts` is gone.
2. With an RPC URL set, a finished `.sns` name on public Send still shows the resolved owner from the proxy, or the line stays empty when the proxy does not return an address. Confirm stays disabled until that address exists. `.sol` is not sent to the proxy.
3. With no RPC URL, `sns.resolve` returns `RPC_MISSING` and does not call the proxy.
4. A configured localhost RPC does not appear in the proxy request.
5. Private Send and batch Send still use the same resolved line.
6. After a one-transaction batch send succeeds, or after leaving the address book for the Tokens tab, the next Tokens-tab Send opens the pick with nothing selected. Back from the amount screen still shows the previous selection.

## Hand test

- Unlocked wallet, a public RPC set, public Send. Enter a known `.sns` name. The line shows a short address. In the service-worker network log that request is `https://sdk-proxy-v2.sns.id/resolve/<name>.sns` with no query string.
- Clear the RPC URL in settings and enter the same name. The line stays empty. The network log has no request to `sdk-proxy-v2.sns.id`. Restore the RPC.
- Set the RPC URL to `http://127.0.0.1:8899`, enter the same name, and confirm the proxy request still has no `rpc` query and does not contain `127.0.0.1`. Restore the previous RPC.
- Enter `name.sol`. The line stays empty and Confirm stays disabled.
- Open private Send and the batch amount screen with the same finished `.sns` name. Each shows the same resolved line as public Send.
- Select one token, send it, return to the Tokens tab, and open Send again. Nothing is selected. Select tokens, open the amount screen, go Back, and those tokens are still selected.
- No full-suite test command. `npm run typecheck` in `wallet/` must succeed. `npx tsx --test wallet/src/background/sns/sns-proxy.test.ts` must succeed.

## Tracks

1. Replace the SDK resolve call with the proxy fetch, drop the package and the Vite shim, and cover the envelope parser with a unit test.
