# Sign auto-sim stops on BlockhashNotFound

**Shell:** real Side panel (`#btn-shell-to-sidebar` from the Home popup).

**Prep:** none if the account already has SOL from an earlier prep. Do not airdrop again. Do not reset the ledger for this scenario.

**Settings:** Language English. Cluster Devnet, Devnet RPC `http://127.0.0.1:8899`, Debug On, Mainnet blockhash RPC `http://127.0.0.1:8787`. Leave custom Mainnet RPC and the Helius API key as already set. Priority fee `5000`.

1. Open `http://127.0.0.1:5173/?rpc=http://127.0.0.1:8899&otherRpc=http://127.0.0.1:8787`. The log's other-cluster RPC must be the mock.
2. Click test-web `#sign-tx-cluster-mismatch` (`Sign transaction（另一叢集 blockhash，省略 chain）`). Wait for the first simulation to finish.
3. The cluster-mismatch notice is visible and Approve is disabled (same as `06`). The expected-changes card shows a failed simulation whose err is `BlockhashNotFound` (string or a one-key object). **Failure details** is a button. Open it once and confirm the snapshot mentions `BlockhashNotFound`, then close the sheet with ×.
4. After that fail is accepted, wait at least 6 seconds. The card must not keep cycling through a fresh auto-sim loading state every 3 seconds. Closing the failure sheet must not start a productive new auto-sim (auto origin is blocked after `BlockhashNotFound`).
5. Click **Retry** once. A user-origin simulation still runs. The cluster-mismatch notice stays. Approve stays disabled under the existing probe rules. Do not Approve. Reject or dismiss.

**Pass:** after the BlockhashNotFound fail, auto-sim stays stopped across the wait in step 4; Retry still simulates; cluster-mismatch and Approve-disabled rules from `06` are unchanged. Nothing is signed or sent.

**Note:** This scenario overlaps the mismatch notice with `06`, but the point is the auto-sim stop and the failure sheet on that err. Prefer running `06` first if both are in the same session.
