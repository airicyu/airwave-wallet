# Implementation review — 0.64.1 Airwave Wallet

- Date: 2026-12-09 (Asia/Hong_Kong)
- Round: **initial**
- Role: implementation review (does not change code)
- Baseline: decided sentences and acceptance in [`../INDEX.md`](../INDEX.md); [`how.md`](./how.md); [`reasoning.md`](./reasoning.md); [`../HANDOFF.md`](../HANDOFF.md)
- Architecture bans: [`../../GUIDELINES.md`](../../GUIDELINES.md) section 4. This patch does not override them. It removes `@solana-name-service/sns-sdk-kit` and does not add a package.
- **Verdict:** no open HIGH. Named commands passed (`npm run typecheck`, parser test). INDEX hand-test steps have no evidence in this review, so manual checks did not pass here. A human still runs the hand test before ship.

## HOW walk

| HOW step | Result |
|----------|--------|
| Drop the kit dependency, `kit-browser-shim.ts`, and the Vite alias; `bun.lock` no longer lists the package | Done. `wallet/package.json` has no `@solana-name-service/sns-sdk-kit`. The shim file is deleted. `wallet/vite.config.ts` has no SNS kit alias. The lockfile diff only removes that package. |
| `finishedSnsName` then `INVALID_SNS` | Done. `handleResolveSns` still rejects a non-string or a name that fails `finishedSnsName`. |
| Missing `rpcUrl` returns `RPC_MISSING` and does not use the URL | Done. `readSettings()` runs before `fetch`. The URL is not read into the request. |
| `GET https://sdk-proxy-v2.sns.id/resolve/` plus the finished name, no query | Done. The call is `PROXY_RESOLVE + encodeURIComponent(domain)`. `finishedSnsName` only allows `[a-z0-9-]{1,32}.sns`, and `encodeURIComponent` leaves that charset unchanged, so the request is the same string HOW writes. |
| Non-OK HTTP returns `SNS_NOT_FOUND` without treating the body as success | Done. `if (!response.ok)` returns before `response.json()`. |
| Success is `s === "ok"` and `@solana/kit` `isAddress(result)`, response `{ address }` | Done. `ownerFromSnsProxyBody` in `sns-proxy.ts`. |
| Network error, bad JSON, other `s`, or a non-address returns `SNS_NOT_FOUND` and does not throw to the popup | Done. The `catch` covers `fetch` rejection and `response.json()` failure. A bad envelope returns null and the same code. |
| Parser unit test, no HTTP | Done. `sns-proxy.test.ts` covers ok plus a base58 address, `s: "error"`, a non-address `result`, and non-object JSON. |
| Blocked e2e note no longer says the SDK uses the selected RPC; scenario stays blocked | Done. First paragraph of `test/e2e/scenarios/19-send-sns-resolve-blocked.md`. |

Popup still calls `sns.resolve` through `sendExtensionRequest` in `use-resolved-recipient.ts`. It does not fetch the proxy. No new command, storage key, catalog string, or Wallet Standard method in this diff.

Architecture: no pending payload, no new storage key, no password, no broadcast. The result still goes out through `respond` with the request's `requestId`. No lamport or token arithmetic.

## Findings

### HIGH

None.

### MEDIUM

None.

### LOW

| ID | Status | Basis |
|----|--------|--------|
| 0641-L01 | **closed** | The batch-draft clears are now a decided sentence in INDEX (Batch pick). They ship with this patch. |

## Acceptance cross-check

| Acceptance sentence | Result | Evidence |
|---------------------|--------|----------|
| 1. Package, Vite alias, and shim are gone | Pass | `wallet/package.json`, `wallet/vite.config.ts`, deleted `wallet/src/background/sns/kit-browser-shim.ts`, `wallet/bun.lock` diff |
| 2. Public Send shows the proxy owner or an empty line; Confirm stays disabled until an address exists; `.sol` is not sent | Not run | Popup still maps `!res.ok` to an empty line and still gates submit on `parsePublicKeyBase58`. `finishedSnsName` still rejects `.sol` before `fetch`. HANDOFF says the extension UI was not walked. No network-log evidence. |
| 3. No RPC URL returns `RPC_MISSING` and does not call the proxy | Not run | Code returns `RPC_MISSING` before `fetch`. No service-worker network log in this review. The parser test does not perform HTTP. |
| 4. A localhost RPC does not appear in the proxy request | Not run | The fetch URL is a constant plus the name. `settings.rpcUrl` is not interpolated. No network log. |
| 5. Private Send and batch Send still use the same resolved line | Not run | Both still use `useResolvedRecipient`. UI not walked. |

## Test results

No full-suite test command.

| Command | cwd | Result |
|---------|-----|--------|
| `npm run typecheck` | `wallet/` | Pass (`tsc --noEmit`, exit 0). |
| `npx tsx --test src/background/sns/sns-proxy.test.ts` | `wallet/` | Pass. 4 tests, 0 failed. INDEX writes the path as `wallet/src/background/sns/sns-proxy.test.ts`; this run used the `wallet/` cwd the review was given. |

Hand test: no evidence. HANDOFF records that the extension UI was not walked. Manual checks did not pass in this review.

## Fix tracker

| ID | Grade | Status | Where it closed |
|----|-------|--------|-----------------|
| 0641-L01 | LOW | closed | INDEX Batch pick row, 2026-12-09 |

## Prior rounds

| Round | Date | Conclusion |
|-------|------|------------|
| initial | 2026-12-09 | No HIGH. Resolver matches INDEX. Named tests passed. Hand test not run. Unrelated staged batch-draft edits recorded as 0641-L01. |
