# 0.61.0 handoff

## Read order

1. [INDEX.md](./INDEX.md) — the requirement
2. [docs/reasoning.md](./docs/reasoning.md)
3. [docs/how.md](./docs/how.md)
4. [docs/design-review.md](./docs/design-review.md) — gate passed (round 2, no open HIGH or MEDIUM)
5. Concept demo: [wallet-driven-confirm-ux.html](../../design-demos/0.61.0/wallet-driven-confirm-ux.html)

## Status

INDEX and the roadmap table are `in progress`. Design gate passed. `version.md` stays `0.60.0` until the user says ship.

## Done in code

- `walletSend` pending records carry `walletAction` (`send`, `shield`, `unshield`, `privateSend`, `register`, `merge`) in service-worker memory.
- That frame hides the Site row, uses the action title, and uses Confirm / Back. Site `signTransaction` / `signAndSendTransaction` stay Sign transaction, Site, Reject / Approve.
- Send, Shield, Unshield, private Send, and the Merge build step use the Review dock label.

## Still to build

- Walk INDEX acceptance in the unpacked toolbar popup and the side panel. `npm run typecheck` in `wallet/` passed in this session. The extension walk has not been done.

## Built after the framing slice

- Public Send and private Send put the address-book label and short address on the expected-changes card. Shield, Unshield, private Send, and Merge add the private amount on that card.
- Close-empty Next and a Merge of 53 or more notes open the shared confirm bound to the in-memory plan or batch. They do not enqueue `walletSend`. Back returns to the pick or Merge form. Close-empty Confirm still uses the existing sending and result screens. A large Merge uses Confirming, then Confirmed, and a mid-wave send failure stops on the existing send-status error. The thin close-empty confirm view and the in-form merge group list are no longer opened.

## Paste-ready

Continue 0.61.0 from the INDEX. Do not reopen design review unless the contract changes. Finish the expected-changes enrichment, then point close-empty and large Merge at the shared confirm shell. Do not auto-sign. Do not commit unless asked.
