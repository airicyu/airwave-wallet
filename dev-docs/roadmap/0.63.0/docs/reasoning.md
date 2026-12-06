# 0.63.0 reasoning

Sign approval re-simulates about every 3 seconds. The failure text lived in a `<details>` element that was rebuilt whenever the logs changed, so an open detail collapsed and the text the user was reading was replaced.

The failure control now opens a sheet over the sign shell and keeps the text from the click. Auto-sim pauses for that time and runs again when the sheet closes. Retry and Apply CU stay available because Apply CU still writes the fee fields on the pending transaction.

A global `pre` rule capped every preformatted block at 240px, so the sheet log sat in a short card. The sheet log opts out of that cap and takes the remaining column.

`BlockhashNotFound` means this transaction's blockhash is no longer valid on the cluster being simulated. Later auto-sim calls return the same error, so the timer stops. The cluster-mismatch probe is a separate one-shot `isBlockhashValid` check on both clusters. It still owns the mismatch card and the Approve lock. Stopping auto-sim does not run that probe again and does not clear its result.
