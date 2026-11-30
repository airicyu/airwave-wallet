# Wallet send confirm heading when auto-approval is off

Same shell, prep, and English locale as `12`. Turn **Wallet-driven transaction auto approval** Off before the send.

Recipient: a throwaway pubkey, as in `12`. Amount `0.1` SOL.

1. Open SOL **Send**, fill amount and recipient, press dock **Confirm** (`#dock-primary`).
2. The existing sign/approval UI is shown (`#screen-send-approval`). The page title is **Confirm send** (not **Sign transaction**). The Site row is still visible, with label **Site** and origin **Airwave** (`#sign-origin`). The footer (`#sign-dock`) still has **Reject** (`#sign-reject`) and **Approve** (`#sign-approve`). There is no Back + Confirm chrome in this footer.
3. Press **Reject**.

**Pass:** step 2 matches that heading and the unchanged Site / Reject / Approve chrome. After Reject, the approval closes and Home SOL is unchanged (Refresh if needed). Set **Wallet-driven transaction auto approval** back to On.

This scenario covers the Send heading only. When the setting is Off, Shield, Unshield, private Send, Register, and Merge of 52 or fewer use the same heading-only parameterization (**Confirm shield**, **Confirm unshield**, **Confirm private send**, **Confirm register**, **Confirm merge**). Do not treat close-empty or Merge of 53+ as going through this sign UI; those still use their own thinner confirms.
