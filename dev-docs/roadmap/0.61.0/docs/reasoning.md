# 0.61.0 reasoning

In 0.60.0, a wallet-initiated Send, Shield, Unshield, private Send, Register, or small Merge is built in the service worker and then submitted to the same sign-approval screen a dApp uses. That screen says Sign transaction, shows a Site row labeled Airwave, and asks the user to Approve. The user already chose the action on a wallet form, so that framing reads as if a website had asked for a signature.

A smoother path is not auto-sign. The Android app currently signs on the first Send tap, with no confirm after the transaction is built. That is too aggressive for an irreversible transfer, and it is not the web target. The confirm must happen after the transaction is built, so the user sees the actual recipient, asset, amount, fee, and any rent reclaim, which can differ from the form preview.

The better split is by who initiated the transaction. Wallet-driven work uses one shared “confirm this action” sheet. Site and dApp requests keep “submit tx for approval.” The confirm body is the existing approval changes summary and inspector, not a thinner sheet. Airwave’s point is that the user sees the built changes before a signature. A short summary that drops expected changes, the inspector, or the fee card would weaken that only on the wallet’s own transfers, including Shield and private Send, where a missed amount is costly.

Close empty token accounts and a Merge of 53 or more notes already have a confirm, but it is a thinner custom surface and then an immediate sign. Leaving those on a separate model would make Send look careful and reclaim or large Merge look abrupt. This version moves both onto the same sheet without turning the wave into a `walletSend` pending. The card shows the totals the wallet already built. A multi-transaction wave is still one confirm, because today’s close-empty and large-merge flows already commit the whole plan with one tap; the change is the body and framing, not a confirm-per-transaction loop. If a large Merge send fails after some transactions have already broadcast, those stay sent and the rest of the wave stops on the existing send-status error.

The approval screen from 0.59.0 still does not show the private change amount. A Shield or private Send confirm that only shows public simulate deltas would hide the value that actually moved in the ring. This version adds that amount to the same expected-changes card.

The form button is Review (or Next on the close-empty pick, and Register on the unregistered surface) so the first tap is visibly a build-and-preview step. The confirm dock uses Back, not Reject, because there is no site request to refuse. Values stay on the form, as they already do when the user rejects a wallet send.

What this version does not do: it does not change dApp approval copy or risk behavior; it does not implement the Android app; it does not auto-sign; and it does not bump the shipped 0.60.0 version files until the user asks to build this version.
