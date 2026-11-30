# Transaction approval settings

**Shell:** real Side panel (`#btn-shell-to-sidebar` from the Home popup).

**Prep:** none. No airdrop.

**Settings:** Language English. Cluster / RPC / Debug may already match `01`.

1. Open Settings. The hub list has a **Transaction approval** row between **Transaction fee** and **Wallet lock**. Its summary (`#hub-summary-tx-approval`) is **On**.
2. Open that row (`#screen-settings-tx-approval`). The switch label is **Wallet-driven transaction auto approval**, the switch is `aria-checked="true"`, and the help text is **On: a wallet-driven one-transaction action signs and submits from the form. Off: the approval screen is shown first.**
3. Toggle the switch off. It is `aria-checked="false"`; after Back, the hub summary is **Off**. Toggle it back on. The switch is `aria-checked="true"` and the hub summary is **On**.

**Pass:** the row sits in that place, the default is On (including a wallet that has never toggled this setting), step 2 matches, and off then on updates both the switch and the hub summary. Leave the setting On.
