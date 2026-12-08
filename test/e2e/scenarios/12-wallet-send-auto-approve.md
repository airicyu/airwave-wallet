# Wallet send auto-approves

**Shell:** real Side panel (`#btn-shell-to-sidebar` from the Home popup).

**Prep:** `bun run e2e-prep -- <address>` once. Do not airdrop again.

**Settings:** Same as `01`, Language English, **Wallet-driven transaction auto approval** On (the default).

Recipient: generate a throwaway address with `solana-keygen new --no-bip39-passphrase --silent --outfile /tmp/airwave-e2e-send-sink.json`, then use that pubkey. Do not send to the active account.

1. Side panel Assets, then Refresh. Note the SOL balance (2 after prep).
2. Open the SOL token, then **Send**. On `#screen-token-send` (0.64.0 layout: recipient block first, then one amount card `.batch-send-card`), paste the throwaway pubkey in `#send-recipient`. The amount card is prefilled with all of the spendable SOL (balance minus one fee reserve); replace it with `0.1` in the card's amount input (`.batch-send-card .batch-card-amount input`, aria-label **Amount**). The old `#send-amount` id no longer exists in 0.64.0. Press dock **Confirm** (`#dock-primary`).
3. The approval review must not appear: `#sign-dock` with **Reject** / **Approve** is not shown, and the title does not stay on **Confirm send** or **Sign transaction** for a review. `#screen-send-approval` goes straight to the existing confirming spinner: title **Confirming**, lead **Waiting for confirmation**, `.send-status-card.is-pending`, and `#sign-dock` hidden.

**Pass:** the confirming spinner appears without a review or Approve step. The status reaches **Confirmed**, or the shell returns to Home after the short confirmed dismiss. After Refresh, Home SOL is less than 2 by about 0.1 plus fee. Leave auto-approval On.
