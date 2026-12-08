# Design review — 0.64.1 Airwave Wallet

- Date: 2026-12-09 (Asia/Hong_Kong)
- Round: **initial**
- Role: design review (does not edit INDEX / HOW / reasoning / HANDOFF / code; this file is not the contract)
- Baseline: decided sentences and acceptance in [`../INDEX.md`](../INDEX.md); [`how.md`](./how.md); [`reasoning.md`](./reasoning.md). No `HANDOFF.md` yet.
- Architecture bans: [`../../GUIDELINES.md`](../../GUIDELINES.md) section 4. This patch does not override them. It removes a dependency and does not add one.
- Current-code sample: `wallet/src/background/sns/resolve-sns-command.ts`, `wallet/src/popup/send/use-resolved-recipient.ts`, `wallet/src/shared/sns/sns-name.ts`, `wallet/manifest.config.ts` (`host_permissions: ["<all_urls>"]`), `wallet/package.json`, `wallet/vite.config.ts`
- **Verdict:** no open HIGH. The proposal is feasible. The review gate passes. Fix M1–M3 in the contract before or with implementation; they do not block the approach.

Parent [0.62.0](../../0.62.0/INDEX.md) owns the `.sns` recipient line, `sns.resolve`, and the selected-cluster SDK resolve. This patch replaces only the resolver. [0.64.0](../../0.64.0/INDEX.md) stays shipped and is not part of this contract. Backlog has no scheduled SNS-proxy idea to treat as decided. `reasoning.md` names the dropped alternative (passing `settings.rpcUrl` as a query).

## Findings (this round)

Closed = written into INDEX / HOW / HANDOFF. Open = the contract still diverges. Non-blocking = record only.

### HIGH

None.

### MEDIUM

| ID | Status | Basis |
|----|--------|--------|
| M1 | **open** | INDEX Failure requires a non-OK HTTP status to return `SNS_NOT_FOUND`. HOW steps 4–5 say parse JSON and treat anything else, including `fetch` rejection, as `SNS_NOT_FOUND`. `fetch` does not reject on HTTP 4xx/5xx. An implementer who follows HOW alone can accept a non-OK body that still has `s === "ok"` and an address. Write into HOW: if `response.ok` is false, return `SNS_NOT_FOUND` and do not treat the body as success. |
| M2 | **open** | Acceptance 3 and 4 are not visible on the resolved line. The hand test only shows an empty line after the RPC URL is cleared, which is the same UI as `SNS_NOT_FOUND`. The named unit test does not perform HTTP, so it cannot show that a missing RPC skips `fetch` or that a localhost RPC is absent from the URL. Add a hand-test note that the service-worker network log has no `sdk-proxy-v2.sns.id` request when RPC is missing, and no `rpc` query when RPC is `127.0.0.1`, or name an equivalent assertion the unit test cannot cover and say the network log is the check. |
| M3 | **open** | Acceptance 5 says private Send and batch Send keep the same resolved line. The hand test only enters a name on public Send. Add one sentence: after the public Send check, open private Send and the batch amount screen with the same finished `.sns` name and confirm the same line (empty or short address). |

### LOW

| ID | Status | Basis |
|----|--------|--------|
| L1 | **open** | The Product paragraph says the command returns `{ address }` or `SNS_NOT_FOUND`. Decided and HOW also return `RPC_MISSING` and `INVALID_SNS`. The decided table is the contract; align the Product sentence so it lists those two codes. |
| L2 | **open** | Tracks is one item and HOW has no Track heading. A one-line `## Track` heading matches the workflow boundary. |

## Acceptance cross-check

| Acceptance sentence | Testable at design level | Gap |
|---------------------|--------------------------|-----|
| 1. Package, Vite alias, and shim are gone | Yes. File presence after the edit. | None. |
| 2. Public Send shows the proxy owner or an empty line; Confirm stays disabled until an address exists; `.sol` is not sent | Yes. Hand test covers the line, Confirm, and `name.sol`. Popup already ignores non-`.sns` text via `finishedSnsName`. | None at design level. |
| 3. No RPC URL returns `RPC_MISSING` and does not call the proxy | The empty line is specified. The distinct code and the skipped request are not in the hand test or the parser test. | M2 |
| 4. Localhost RPC does not appear in the proxy request | Not in the hand test. Parser test has no HTTP. | M2 |
| 5. Private Send and batch Send keep the same resolved line | Decided as unchanged surfaces. Current `useResolvedRecipient` is the shared hook. | M3 hand-test sentence missing |

## Current-code sample

Current code still resolves with `@solana-name-service/sns-sdk-kit` and `settings.rpcUrl` (`resolve-sns-command.ts`). That is the 0.62.0 path this version replaces. It is not a design HIGH.

What already matches the proposal and should stay:

- `finishedSnsName` allows only `^[a-z0-9-]{1,32}\.sns$`, so `.sol` never becomes a command payload.
- Missing `rpcUrl` already returns `RPC_MISSING` before any resolve call.
- The popup calls `sns.resolve` only and maps any `!res.ok` to an empty line, so `SNS_NOT_FOUND` and `RPC_MISSING` both keep Confirm disabled.
- `manifest.config.ts` already has `host_permissions: ["<all_urls>"]`, so a service-worker `fetch` to `https://sdk-proxy-v2.sns.id` does not need a new permission in this version.
- Popup `parsePublicKeyBase58` already checks `@solana/kit` `isAddress`, so the command success check and the line check use the same predicate.

`test/e2e/scenarios/19-send-sns-resolve-blocked.md` still says the SDK uses the selected RPC. INDEX and HOW already require that paragraph to change and the scenario to stay blocked. That is in scope, not a conflict.

## Fix tracker

| ID | Grade | Status | Where it closed |
|----|-------|--------|-----------------|
| M1 | MEDIUM | closed | INDEX Failure; HOW Call step 4 |
| M2 | MEDIUM | closed | INDEX Hand test, RPC-cleared and localhost bullets |
| M3 | MEDIUM | closed | INDEX Hand test, private Send and batch amount screen |
| L1 | LOW | closed | INDEX Product failure codes |
| L2 | LOW | closed | HOW `## Track 1` |

## Prior rounds

| Round | Date | Conclusion |
|-------|------|------------|
| initial | 2026-12-09 | Feasible. No HIGH. Gate passes. M1–M3 should be written into HOW or the hand test. |
| re-review 2 | 2026-12-09 | M1–M3 and L1–L2 are in INDEX or HOW. No new findings. Gate passes. |

---

# Design review — 0.64.1 Airwave Wallet

- Date: 2026-12-09 (Asia/Hong_Kong)
- Round: **re-review 2**
- Role: design review (does not edit INDEX / HOW / reasoning / HANDOFF / code; this file is not the contract)
- Baseline: decided sentences and acceptance in [`../INDEX.md`](../INDEX.md); [`how.md`](./how.md); [`reasoning.md`](./reasoning.md); [`../HANDOFF.md`](../HANDOFF.md)
- Architecture bans: [`../../GUIDELINES.md`](../../GUIDELINES.md) section 4. This patch does not override them. It removes a dependency and does not add one.
- Current-code sample: `wallet/src/background/sns/resolve-sns-command.ts`, `wallet/src/shared/sns/sns-name.ts`, `wallet/manifest.config.ts` (`host_permissions: ["<all_urls>"]`), `wallet/package.json`, `wallet/vite.config.ts`
- **Verdict:** no open HIGH. The proposal is feasible. The review gate passes. M1–M3 and L1–L2 are closed in the contract.

The initial section above stays the first-round record. Status changes are only in this round and in the fix tracker.

## Findings (this round)

Closed = written into INDEX / HOW. Open = the contract still diverges.

### HIGH

None.

### MEDIUM

| ID | Status | Basis |
|----|--------|--------|
| M1 — non-OK HTTP must not be success | **closed** | INDEX Failure: if `response.ok` is false, return `SNS_NOT_FOUND` and do not treat the body as success. HOW Call step 4: if `response.ok` is false, return `SNS_NOT_FOUND` and do not parse the body as a success envelope. |
| M2 — skipped proxy and localhost URL are not only an empty line | **closed** | Hand test: with no RPC URL, the network log has no request to `sdk-proxy-v2.sns.id`. With RPC `http://127.0.0.1:8899`, the proxy request has no `rpc` query and does not contain `127.0.0.1`. |
| M3 — private Send and batch Send hand test | **closed** | Hand test: open private Send and the batch amount screen with the same finished `.sns` name; each shows the same resolved line as public Send. |

No new MEDIUM.

### LOW

| ID | Status | Basis |
|----|--------|--------|
| L1 — Product failure codes | **closed** | Product: failure returns `INVALID_SNS`, `RPC_MISSING`, or `SNS_NOT_FOUND`. |
| L2 — Track heading | **closed** | HOW has `## Track 1` before the call steps. INDEX Tracks remains that one item. |

No new LOW.

## Acceptance cross-check

| Acceptance sentence | Testable at design level | Gap |
|---------------------|--------------------------|-----|
| 1. Package, Vite alias, and shim are gone | Yes. File presence after the edit. | None. |
| 2. Public Send shows the proxy owner or an empty line; Confirm stays disabled until an address exists; `.sol` is not sent | Yes. Hand test covers the line, Confirm, `name.sol`, and the proxy URL with no query. | None. |
| 3. No RPC URL returns `RPC_MISSING` and does not call the proxy | Yes. Empty line plus no `sdk-proxy-v2.sns.id` request in the service-worker network log. | None. |
| 4. Localhost RPC does not appear in the proxy request | Yes. Hand test checks the request has no `rpc` query and does not contain `127.0.0.1`. | None. |
| 5. Private Send and batch Send keep the same resolved line | Yes. Hand test opens both surfaces with the same finished name. | None. |

## Current-code sample

`resolve-sns-command.ts` still calls `@solana-name-service/sns-sdk-kit` `resolve` with `settings.rpcUrl`. That is the 0.62.0 path this version replaces. It is not a design HIGH.

What already matches and should stay: `finishedSnsName` only accepts `^[a-z0-9-]{1,32}\.sns$`; a missing `rpcUrl` returns `RPC_MISSING` before resolve; a thrown resolve becomes `SNS_NOT_FOUND`; `host_permissions` already includes `<all_urls>`.

GUIDELINES section 4 is unchanged: same `sns.resolve` command and `requestId` result, no new storage key, no custody change, no new dependency, no amount arithmetic. `reasoning.md` still names the dropped alternative of passing `settings.rpcUrl` as a query. HOW stays inside INDEX: package and shim removal, proxy fetch, parser unit test, and the blocked e2e note.
