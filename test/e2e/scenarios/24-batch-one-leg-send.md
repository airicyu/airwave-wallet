# Batch amount screen, one positive leg (0.64.0)

**Shell:** real Side panel (`#btn-shell-to-sidebar` from the Home popup).

**Prep:** `bun run e2e-prep -- <address> --no-reset` only if SOL is under about 0.5. Otherwise none. Do not reset the ledger (keeps e2e SPL tokens for `25` / `26`). No double airdrop.

**Settings:** Same as `22`. Language English. **Wallet-driven transaction auto approval** On (default) for the first pass.

Recipient: the throwaway pubkey from `12`. Amount `0.1` SOL.

This path sends one positive amount, so the popup calls the existing `wallet.beginSend` and uses the existing public Send approval, exactly like token-detail Send in `12`.

1. Side panel Assets → Tokens, Refresh, note SOL.
2. Tokens tab **Send** → pick → select SOL only → **Next**. On `#screen-batch-send`, paste the throwaway pubkey in `#batch-recipient` and set the SOL card amount to `0.1`. Press dock **Confirm**.
3. No batch confirm screen (`#screen-batch-send-confirm`) appears. With auto-approval On, the confirming spinner appears directly (title **Confirming**, lead **Waiting for confirmation**), as in `12`.

**Pass:** one positive leg goes straight to the existing Send confirming / confirmed flow with no batch confirm screen. After it settles the popup returns to Tokens and, after Refresh, SOL is lower by about 0.1 plus fee.

Optional second pass (auto-approval Off): repeat with a new amount `0.1`. The approval screen opens with title **Confirm send** as in `13`. Press **Reject**; balance unchanged. Turn auto-approval back On.
