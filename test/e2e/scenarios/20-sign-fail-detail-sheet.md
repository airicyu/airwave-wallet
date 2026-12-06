# Sign failure details sheet

**Shell:** real Side panel (`#btn-shell-to-sidebar` from the Home popup).

**Prep:** none if the account already has about 2 SOL from an earlier prep. Do not airdrop again. The fail sample needs a balance well under 10 SOL so simulation fails.

**Settings:** Language English. Cluster Devnet, Devnet RPC `http://127.0.0.1:8899`, Debug On. Leave custom Mainnet RPC and the Helius API key as already set. Mainnet blockhash / Jupiter / OpenRouter may already point at mock `http://127.0.0.1:8787`. Priority fee `5000`.

1. Open `http://127.0.0.1:5173/?rpc=http://127.0.0.1:8899`. Connect if needed, then keep the Side panel on the sign shell.
2. Click test-web `#sign-tx-fail` (`Sign transaction（預期模擬失敗）`). Wait until the expected-changes card shows a failed simulation. There is a **Failure details** button (`.delta-fail-open`), not an inline `<details>` disclosure. The muted line under it is the cannot-estimate copy. Approve may stay enabled. Do not Approve.
3. Click **Failure details**. A full-screen sheet (`.sim-fail-veil` / `.ai-sheet`) covers the sign shell. Title is **Failure details**. The log (`.sim-fail-log`) shows the error JSON and logs from that click and fills the sheet under the title (not capped at 240px). The × control has aria-label **Close failure details**. Copy is available on the sheet head.
4. Leave the sheet open for at least 4 seconds (past one auto-sim interval). The sheet text must not change. The expected-changes card under the veil must not be rewritten by a 3-second refresh.
5. Close with × (or Escape). The sheet goes away. One auto-sim starts again; the card may briefly show loading, then a failed result again with **Failure details** as a button. Do not Approve. Reject or dismiss.

**Pass:** steps 2–5 match the button (not `<details>`), the sheet snapshot that stays fixed while open, the pause across one refresh interval, and one auto-sim after close. Nothing is signed or sent.
