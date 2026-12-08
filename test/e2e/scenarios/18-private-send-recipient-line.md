# Private Send resolved recipient line

**Shell:** real Side panel (`#btn-shell-to-sidebar` from the Home popup).

**Prep:** none. No airdrop. Do not press Confirm. This scenario does not complete a private Send.

**Settings:** Same as `15`. Language English.

Private Send is only reachable when the active account already has the private-send entry on that token. If the account is not registered for the private pool, or the token has no private Send, **stop and report that** — do not try to register or fund a new path here.

1. Open a token that already offers private Send, then **Private Send** (`#screen-private-send`). The recipient field (`#private-send-recipient`) placeholder is **Address or name.sns**. Under it, the same resolved line as public Send: label **Address :**, then `-` when empty.
2. Type `alice` or paste `e2e-unresolved.sns`. The line stays **Address :** `-`. `#dock-primary` stays disabled (a missing resolved address is enough; do not wait for a success path).
3. Paste a throwaway base58 pubkey that is not a registered private recipient (the `15` sink is fine). The pill appears with the short address, same hover and copy behavior as public Send. After the registered-recipient check returns, **This address is not registered** appears on the line directly under the resolved line (`p.error.resolved-note`, inside the recipient block, above the 0.64.0 amount card), and Confirm stays disabled.
4. If an e2e `.sns` book card from `17` is still present (it should not be; `17` deletes it), do not rely on it. The book icon rules are the same hook as public Send and are already covered in `17`.

**Pass:** private Send shows the same placeholder and resolved line. An unresolved or partial recipient keeps the dash and a disabled Confirm. An unregistered resolved address shows **This address is not registered** directly under the resolved line and does not enable Confirm. Nothing is signed or sent.
