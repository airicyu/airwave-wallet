# Tokens-tab Send / Shield squares and batch pick (0.64.0)

**Shell:** real Side panel (`#btn-shell-to-sidebar` from the Home popup).

**Prep:** none if the account already has SOL from an earlier prep. Use `bun run e2e-prep -- <address> --no-reset` only if SOL is empty. Do not reset the ledger (it would drop any e2e SPL tokens minted for `25` / `26`). Do not press Confirm on any amount screen.

**Settings:** Language English. Cluster Devnet, Devnet RPC `http://127.0.0.1:8899`, Debug On. Leave custom Mainnet RPC and the Helius API key as already set.

Active account: Imported 1 (a normal signing account, not combined, not watch-only).

1. Side panel Assets, **Tokens** tab. Above the token list and below the subtabs there is a centered row (`.privacy-actions`) with two square buttons (`.token-detail-action`): **Send** (`IconSend`) then **Shield**. Each square is 80×72, icon above the label, both icons in the accent color. Neither button stretches across the row. Recycle and refresh stay as icon buttons in the tab header.
2. Hover one square: the border changes and the fill lightens slightly; the button is not painted in accent, and the icon stays accent.
3. Press **Send**. `#screen-batch-send-pick` opens; the header title (`#subpage-title`) is **Choose tokens**. The list is the Tokens tab list in the same order (SOL first when present), each row the home token card with a checkbox (`.privacy-check`) in front of the trust shield. Above the list is **Select all** (`.batch-select-all`, `role="checkbox"`). Dock **Next** (`#dock-primary`) is disabled.
4. Click one row. The row's checkbox turns on (`aria-pressed="true"`), the row does not open token detail. **Select all** shows a dash (`.privacy-check.mixed`, `aria-checked="mixed"`) unless there is only one row, in which case it is checked. Next enables.
5. Click **Select all** while it shows the dash. Every row becomes selected and Select all is checked (`aria-checked="true"`). Click **Select all** again: every row is cleared, Select all is empty (`aria-checked="false"`), and Next is disabled.
6. Select one row, press Next. `#screen-batch-send` opens (header **Send**). Header Back (`#btn-back`) returns to the pick. Header Back again returns to the Tokens tab.
7. Back on the Tokens tab, press **Shield**. The same token list that Private balances **Shield** opens (`shield-pick`) appears. Header Back returns to Tokens.
8. Open a public token detail (for example SOL). **Send** and **Shield** are two squares of the same 80×72 size, centered. Token detail **Send** still opens the single-token form (`#screen-token-send`).
9. If the Private balances tab is reachable for this account, check that **Shield** and **Unshield** are two squares of that size, centered. If a private token detail is reachable, its Send / Shield / Unshield / Merge are four squares on one centered row; English **Merge UTXO** wraps inside its square. If private balances are not set up, note it and skip this step; do not register.

**Pass:** the Tokens tab Send and Shield squares, the pick checkboxes with tri-state Select all (dash click selects all, checked click clears), Next disabled only with nothing selected, the pick → amount → pick → Tokens back chain, and Tokens-tab Shield opening `shield-pick`. Nothing is signed or sent.
