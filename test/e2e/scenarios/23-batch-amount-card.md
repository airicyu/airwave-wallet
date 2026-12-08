# Batch amount screen and shared amount card (0.64.0)

**Shell:** real Side panel (`#btn-shell-to-sidebar` from the Home popup).

**Prep:** none if the account already has SOL. Do not reset the ledger. Do not press Confirm (submit paths are `24`–`26`).

**Settings:** Same as `22`. Language English.

Recipient to paste: a throwaway pubkey (for example the existing `/tmp/airwave-e2e-send-sink.json` from `12`). Do not send to the active account.

Amount card (`.batch-send-card`), shared by the batch amount screen, token-detail Send, Private Send, and Shield:
- line 1: trust shield, token icon, token name on the left; spendable balance + symbol on the right (`.batch-card-balance`)
- line 2: amount input (aria-label **Amount**), **50%**, **Max** (`.send-max-btn`; English label is **Max**, the roadmap calls it All)
- line 3: slider (`.batch-card-slider`, 0–100, step 1) and on its right the share `.batch-card-pct` as `N%`

For SOL, spendable = balance − one fee reserve (5,000 lamports + priority fee 5,000 = 0.00001 SOL). With 2 SOL, spendable is 1.99999 SOL.

1. Tokens tab **Send** → pick SOL only → **Next**. `#screen-batch-send` opens, header **Send**. The **Recipient** block is the first block, above the card: label **Recipient**, input `#batch-recipient` with placeholder **Address or name.sns**, the address-book icon, and under it the resolved line **Address :** `-`. Dock **Confirm** (`#dock-primary`) is disabled while the recipient is empty, and no invalid-address error is shown.
2. The SOL card's amount input is prefilled with all spendable SOL (1.99999 with 2 SOL). The slider is at 100 and the percent reads **100%**.
3. Press **50%**. The input becomes half of spendable (0.999995 with 2 SOL) and the percent reads **50%**. Press **Max**: back to all spendable, **100%**.
4. Move the slider (drag or arrow keys) to some value, for example 25. The input changes to that share of spendable and the percent shows the same rounded integer (25%). Typing an amount in the input moves the slider thumb and the percent to that amount's share.
5. Type `0` in the amount, then clear it. With the recipient still empty, Confirm stays disabled. Paste the throwaway pubkey in `#batch-recipient`: the light-blue pill appears on the resolved line as in `15`. On the batch amount screen, Confirm enables once the recipient resolves, even with a zero or empty amount (the batch screen checks amounts only on submit). Clear the recipient again: Confirm disables. With the recipient resolved and the only card's amount `0` or empty, pressing Confirm stays on the amount screen and shows **Invalid amount or token data** under the cards; nothing is built or sent.
6. Set the amount to something, press the address-book icon, and come back (Back, or pick a card). The popup returns to `#screen-batch-send` and the amount is kept.
7. Change the amount, then header Back to the pick, then Next again. The amount is refilled with all spendable (header Back from the amount screen to the pick clears the amount strings).
8. Open SOL token detail → **Send** (`#screen-token-send`). The recipient block (`#send-recipient`) is above the same amount card. The old balance line and `#send-amount` / `#send-half` / `#send-max` are gone. The amount is prefilled with all spendable SOL; 50%, Max, and the slider behave as in steps 3–4. Confirm stays disabled until `#send-recipient` resolves.
9. If Shield is reachable: open the SOL **Shield** amount screen. It shows the same amount card, prefilled with all spendable (public-send slice). Do not confirm. If Private Send is reachable, its amount card sits under the recipient block and opens at all of the private balance. Skip whichever is not set up and note it.

**Pass:** recipient above the cards, the prefilled all-spendable amount, 50% / Max / slider writing the same field with a 1%-step rounded percent, Confirm gated only by a resolved recipient with no invalid-address error, address-book return keeping the amount, Back to the pick clearing amounts, and token-detail Send (and Shield / Private Send when reachable) using the same card. Nothing is signed or sent.
