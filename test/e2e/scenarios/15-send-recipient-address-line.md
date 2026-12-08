# Public Send resolved line (address, partial, .sol)

**Shell:** real Side panel (`#btn-shell-to-sidebar` from the Home popup).

**Prep:** none if the account already has SOL from an earlier prep. If Confirm-enabled is asserted and the balance is empty, run `bun run e2e-prep -- <address>` once. Do not airdrop again. Do not press Confirm in this scenario (submit of a base58 recipient is covered by `12`).

**Settings:** Language English. Cluster Devnet, Devnet RPC `http://127.0.0.1:8899`, Debug On. Leave custom Mainnet RPC and the Helius API key as already set. Jupiter / OpenRouter / Mainnet blockhash probe may already point at mock `http://127.0.0.1:8787`.

Recipient to paste: generate a throwaway pubkey with `solana-keygen new --no-bip39-passphrase --silent --outfile /tmp/airwave-e2e-sns-sink.json`, then use that pubkey. Do not send to the active account.

1. Side panel Assets, open the SOL token, then **Send** (`#screen-token-send`). The recipient field (`#send-recipient`) placeholder is **Address or name.sns**. Under the field, `.resolved-target` shows the label **Address :** and then `-`. Nothing sits to the left of that label. `#dock-primary` stays disabled while the recipient is empty (even after an amount is entered).
2. Type `alice`, then `alice.s`, then `alice.sol`. After each value, the line stays **Address :** `-` with no pill, and Confirm stays disabled. The line must change immediately; it must not wait on a network lookup.
3. Paste the throwaway pubkey into `#send-recipient`. The line still starts with **Address :** (the label does not move). A light-blue pill (`.resolved-pill`) shows the first 4 and last 4 characters with an ellipsis `…` (the same `shortAddr` form as elsewhere). The name is not repeated on the line. Hovering the pill shows the full address as the tooltip. Clicking the pill copies the full address (`common.copy`). In 0.64.0 the recipient block is above the amount card, and the amount card is prefilled with all spendable SOL, so no amount needs to be typed (the old `#send-amount` id is gone). Confirm enables. Do not press Confirm.
4. Replace the address with `alice`. The pill disappears immediately and the line returns to **Address :** `-`. Confirm disables.

**Pass:** steps 1–4 match that placeholder, the unresolved dash, no lookup delay on a partial or `.sol` string, the instant pill for a valid address (short form, hover, copy), and the immediate clear when the field is no longer an address. Nothing is signed or sent.
