# Batch send, several tokens in one transaction (0.64.0)

**Shell:** real Side panel (`#btn-shell-to-sidebar` from the Home popup).

**Prep:** the account needs SOL (about 2) **and at least two SPL tokens with a balance**. Do **not** reset the ledger. The current local ledger for Imported 1 (`7CoHoi4uerjDnF9y7KWJS9THYHCcyTmYKrGjaNxQc2yh`) has only SOL, so mint e2e tokens first, on the local validator only (always pass `--url http://127.0.0.1:8899`; the box `solana config` default RPC is public mainnet):

```text
cd /workspace/airwave-wallet/test-ledger
F=faucet-keypair.json           # local validator faucet (test only)
A=7CoHoi4uerjDnF9y7KWJS9THYHCcyTmYKrGjaNxQc2yh
for i in $(seq 1 8); do         # 8 tokens in total: 2+ for this scenario, 8 for 26
  M=$(spl-token create-token --url http://127.0.0.1:8899 --fee-payer $F --mint-authority $F --decimals 6 --output json | python3 -c 'import json,sys; d=json.load(sys.stdin); print(d.get("commandOutput",d).get("address",""))')
  spl-token create-account "$M" --url http://127.0.0.1:8899 --fee-payer $F --owner $A   # required before mint --recipient-owner
  spl-token mint "$M" 100 --url http://127.0.0.1:8899 --fee-payer $F --mint-authority $F --recipient-owner $A
  echo "$M" >> /workspace/e2e-064/spl-mints.txt
done
spl-token accounts --url http://127.0.0.1:8899 --owner $A
```

Already done on the box on 2026-12-08: 8 SPL mints (100 each, 6 decimals) are held by Imported 1 on the running local validator, alongside 2 SOL. The mint list is `/workspace/e2e-064/spl-mints.txt`. Do not run `e2e-prep` without `--no-reset`, and do not restart the validator with `--reset`, or these tokens are lost.

Then Refresh the Side panel Tokens tab. Minted tokens have no Jupiter metadata, so rows may show a short mint instead of a name. That is fine.

**Settings:** Same as `22`. Language English. Auto-approval On.

Recipient: a fresh throwaway pubkey (generate as in `12`). It has no token accounts, so each SPL leg also creates the destination ATA (rent paid by the sender).

1. Tokens tab **Send** → pick. Select SOL and two SPL tokens (three rows). The cards on the amount screen follow the Tokens list order, not the click order.
2. On `#screen-batch-send`, paste the throwaway pubkey in `#batch-recipient`. Set small amounts on each card, for example `0.1` SOL and `1` on each SPL card. Press dock **Confirm**.
3. No batch confirm screen (`#screen-batch-send-confirm`) appears: three legs with destination-ATA creation still fit one transaction (about 660 bytes, cap 1232). With auto-approval On, the existing Send confirming spinner appears directly.

**Pass:** several positive legs that fit one transaction go through one existing public Send approval (auto-approved here) with no batch confirm screen. After it settles, the popup is on Tokens; after Refresh, SOL, and both SPL balances are lower by the sent amounts (SOL also by fee and ATA rent).

Check on chain if useful: `solana --url http://127.0.0.1:8899 transaction <signature>` shows the transfers in one transaction.
