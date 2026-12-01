# Public Send unresolved `.sns` name

**Shell:** real Side panel (`#btn-shell-to-sidebar` from the Home popup).

**Prep:** none. No airdrop. Do not press Confirm.

**Settings:** Same as `15`. Cluster stays Devnet with RPC `http://127.0.0.1:8899`. `sns.resolve` uses that selected-cluster RPC. The local validator has no SNS records, so a finished `.sns` name must not resolve here.

Use the finished name `e2e-unresolved.sns` (trim/lowercase form matches `^[a-z0-9-]{1,32}\.sns$`).

1. Open SOL **Send**. If `#send-recipient` still has an address from `15`, the pill may still be visible. Paste `e2e-unresolved.sns`. The previous pill must clear immediately to **Address :** `-`. Confirm stays disabled.
2. Wait at least one second. The line stays **Address :** `-`. There is no "name not found" (or other failure) sentence under the field. Confirm stays disabled.
3. Change the field to `E2E-Unresolved.SNS` (same name, different case and no extra words). The field keeps the raw text. After a moment the line is still **Address :** `-` (resolve uses the trimmed lowercase name, and the local RPC still has no record).
4. Change the field to `e2e-unresolved.sns.sol` or a 33-character label plus `.sns`. The line stays `-` immediately; that string is not a finished `.sns` name.

**Pass:** a finished name that does not resolve keeps the dashed line and a disabled Confirm, with no extra error sentence. Replacing an address with a finished name clears the old pill before any lookup returns. Partial or non-`.sns` strings do not later turn into a pill. Nothing is signed or sent.

A successful resolve (pill of the resolved owner, submit uses that address, submit-time mismatch updates the pill and does not send) is not covered here. That path needs an RPC that actually hosts SNS, which the standing Devnet local validator does not. See `19`.
