/**
 * Wire packing and SOL budget for a batch send.
 * Does not start a pending approval or talk to RPC.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { getTransferSolInstruction } from "@solana-program/system";
import type { Blockhash } from "@solana/kit";
import { loadedAccountFromPrivateSeed } from "../../shared/vault/keypair-bytes.ts";
import {
  BATCH_SEND_MAX_TX_BYTES,
  batchIsSolvent,
  measureWalletSendWireBytes,
  packGroupsByWire,
  positiveAmountLegs,
} from "./batch-pack.ts";

const BLOCKHASH = "4sGjMW1sUnHzSxGspuhpqLDx6wiyjNtZAMdL4VZHirAn" as Blockhash;

async function signers() {
  const seed = (n: number) => Uint8Array.from({ length: 32 }, (_, i) => (n + i) % 255);
  const payer = await loadedAccountFromPrivateSeed(seed(1));
  const dest = await loadedAccountFromPrivateSeed(seed(9));
  return { payer, dest };
}

test("two small legs pack into one wire and keep input order", async () => {
  const { payer, dest } = await signers();
  const leg = () =>
    getTransferSolInstruction({
      source: payer.signer,
      destination: dest.signer.address,
      amount: 1n,
    });
  const legs = [leg(), leg()];
  const packed = packGroupsByWire(legs, (group) =>
    measureWalletSendWireBytes(payer.signer.address, group, BLOCKHASH, 1n, 0n),
  );
  assert.ok(!("code" in packed));
  if ("code" in packed) return;
  assert.equal(packed.groups.length, 1);
  assert.equal(packed.groups[0]?.length, 2);
  const bytes = measureWalletSendWireBytes(payer.signer.address, packed.groups[0]!, BLOCKHASH, 1n, 0n);
  assert.ok(bytes <= BATCH_SEND_MAX_TX_BYTES);
});

test("enough legs to pass 1232 bytes split into whole groups under the cap", async () => {
  const { payer, dest } = await signers();
  const one = () =>
    getTransferSolInstruction({
      source: payer.signer,
      destination: dest.signer.address,
      amount: 1n,
    });
  const measure = (group: ReturnType<typeof one>[]) =>
    measureWalletSendWireBytes(payer.signer.address, group, BLOCKHASH, 1n, 0n);
  const legs = [one()];
  while (measure(legs) <= BATCH_SEND_MAX_TX_BYTES && legs.length < 400) {
    legs.push(one());
  }
  assert.ok(measure(legs) > BATCH_SEND_MAX_TX_BYTES);
  const packed = packGroupsByWire(legs, measure);
  assert.ok(!("code" in packed));
  if ("code" in packed) return;
  assert.ok(packed.groups.length >= 2);
  assert.deepEqual(packed.groups.flat(), legs);
  for (const group of packed.groups) {
    assert.ok(group.length >= 1);
    assert.ok(measure(group) <= BATCH_SEND_MAX_TX_BYTES);
  }
});

test("a leg that does not fit an empty group is invalid", () => {
  const packed = packGroupsByWire(["only"], () => BATCH_SEND_MAX_TX_BYTES + 1);
  assert.deepEqual(packed, { code: "INVALID_PAYLOAD" });
});

test("batchIsSolvent allows one reserve and rejects a second group or missing rent", () => {
  const transfer = 1_000n;
  const reserve = 5_000n;
  const balance = transfer + reserve;
  assert.equal(
    batchIsSolvent({
      solBalance: balance,
      solTransferLamports: transfer,
      groupCount: 1,
      missingAtaRentLamports: 0n,
      reserveLamports: reserve,
    }),
    true,
  );
  assert.equal(
    batchIsSolvent({
      solBalance: balance,
      solTransferLamports: transfer,
      groupCount: 2,
      missingAtaRentLamports: 0n,
      reserveLamports: reserve,
    }),
    false,
  );
  assert.equal(
    batchIsSolvent({
      solBalance: balance,
      solTransferLamports: transfer,
      groupCount: 1,
      missingAtaRentLamports: 1n,
      reserveLamports: reserve,
    }),
    false,
  );
});

test("a zero amount is omitted and one positive amount remains", () => {
  const legs = [
    { tokenId: "sol", amountUi: "0" },
    { tokenId: "usdc", amountUi: "1" },
  ];
  const kept = positiveAmountLegs(legs, (leg) => (leg.amountUi === "0" ? 0n : 1n));
  assert.ok(kept !== "none");
  if (kept === "none") return;
  assert.equal(kept.length, 1);
  assert.equal(kept[0]?.tokenId, "usdc");
  assert.equal(positiveAmountLegs(legs, () => 0n), "none");
});
