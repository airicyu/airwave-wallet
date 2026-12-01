# Address book address and `.sns` targets

**Shell:** real Side panel (`#btn-shell-to-sidebar` from the Home popup).

**Prep:** none. No airdrop. Do not press Send Confirm.

**Settings:** Same as `15`. Language English.

Use a throwaway pubkey as in `15` (the existing `/tmp/airwave-e2e-sns-sink.json` is fine) and the finished name `e2e-unresolved.sns`. Give the cards obvious e2e names (`e2e address`, `e2e sns`). Delete both cards at the end so the book is not left with test rows.

1. Open the address book (menu **Address book**, or the equivalent `#btn-go-add-address` path from the book list). Press add (`#btn-go-add-address`) if the list is already on screen. On the add screen, the target field label is **Address** (`#address-card-address`; the unused catalog key `addressCards.targetSns` is not on this screen). The placeholder is **Address or name.sns**. The name field (`#address-card-name`) is optional.
2. Type `alice` or `alice.s` or `alice.sol` in `#address-card-address`. Dock **Add** (`#dock-primary`) stays disabled. Paste the throwaway pubkey, name `e2e address`, and press Add. The list shows that card's display name and the short address, with a copy control.
3. Add again. Name `e2e sns`, target `e2e-unresolved.sns`. The list shows the stored name `e2e-unresolved.sns`, not a short address, and has no copy control (an `sns` card does not store a resolved owner). Open rename for that card: the hint is the `.sns` name; change only the display name to `e2e sns 2`, confirm, and the row's target is still `e2e-unresolved.sns`.
4. Add the same pubkey or the same `e2e-unresolved.sns` again. The form shows **Address already saved** and does not create a second card.
5. Open SOL **Send**. Press the book icon next to `#send-recipient` and pick the address card. The field fills with the pubkey, the resolved line shows the book icon (`.resolved-book`) immediately before the short-address pill, and the label **Address :** does not shift. Change one character of the field; the book icon disappears. Paste the exact stored pubkey again; the icon returns.
6. Pick the `.sns` card. The field fills with `e2e-unresolved.sns` (the stored name, not an owner address). The book icon sits immediately before `-` (this name does not resolve on the local validator). Type or paste that same finished name after clearing the field; the icon appears again. Change the field away from that stored name; the icon disappears.
7. Return to the address book and delete both e2e cards. Confirm the browser dialog each time.

**Pass:** both kinds of card can be added and listed as in steps 2–3, duplicates are rejected, Send pick / type / paste of a stored target shows the book icon in the right place, and both e2e cards are removed in step 7.

This scenario does not restart the extension (after unlock, do not reload). Same-session navigation away and back must keep the cards until they are deleted. Persistence across a real extension restart is a product acceptance item, not part of this run.
