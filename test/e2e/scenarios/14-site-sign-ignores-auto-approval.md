# Site sign ignores wallet auto-approval

Same shell, prep, and settings as `01`, Language English. This is a site request from test-web, not a wallet-driven send.

1. With **Wallet-driven transaction auto approval** On, open `http://127.0.0.1:5173/?rpc=http://127.0.0.1:8899`. Connect if needed. Click **Sign transaction**. The Side panel must show the approval review: title **Sign transaction**, Site row visible, **Reject** and **Approve** both available. It must not auto-approve or jump to the confirming spinner. Reject.
2. Turn **Wallet-driven transaction auto approval** Off. Click **Sign transaction** again. The title is still **Sign transaction** (not **Confirm send**). Site, Reject, and Approve are unchanged. Reject.

**Pass:** both steps show the site sign review with title **Sign transaction** and do not auto-submit. The log has no new broadcast from these rejects. Set **Wallet-driven transaction auto approval** back to On.
