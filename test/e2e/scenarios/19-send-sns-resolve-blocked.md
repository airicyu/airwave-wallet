# Public Send successful `.sns` resolve (blocked)

**Blocked.** `sns.resolve` calls `@solana-name-service/sns-sdk-kit` `resolve` with the **selected cluster** RPC (`readSettings().rpcUrl`). Under the standing e2e settings that is Devnet `http://127.0.0.1:8899`, which has no SNS records. The mock on `:8787` is extension HTTP only (Helius / Jupiter / OpenRouter / blockhash probe) and is not on this path. There is no Debug override for the SNS resolver.

This file is kept so the success-path checks are not forgotten. Do not switch Cluster or Devnet RPC just to run it during the standard 0.62.0 pass. `16` already covers the local unresolved name.

The steps and Pass below are for a later run against an RPC that actually hosts `.sns` names, without changing product code, and only if the operator explicitly changes cluster settings for this scenario and restores Devnet `http://127.0.0.1:8899` afterward.

1. On public Send, enter a known-good `name.sns`. Within one second at most one resolve runs. While it is in flight the line stays **Address :** `-`. Then the pill shows the short resolved owner. The field still holds the raw name; the name is not repeated on the line. Confirm uses that address, not the name string.
2. If a submit-time resolve returns a different owner, the pill updates to that new short address and that click does not send. If resolve fails, the line returns to **Address :** `-` and that click does not send.
3. Change the field to another finished name while a lookup is in flight. The stale owner is not shown (the line goes back to `-` until the new result).
4. The same resolved line applies to private Send. A resolved owner still has to pass the existing registered-recipient check.

**Pass:** not runnable on the local validator. Leave this scenario blocked unless an operator-approved RPC change makes steps 1–4 observable, then restore the standing Devnet RPC.
