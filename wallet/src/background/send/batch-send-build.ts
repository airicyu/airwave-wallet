/**
 * Rebuilds one stashed send group against live balances and the 1232-byte wire cap.
 * Does not insert a pending record or sign.
 */
import { address } from "@solana/kit";
import type { BatchSendGroupLeg } from "../../shared/protocol";
import { solReserveLamports } from "../../shared/send";
import { solanaRpcForUrl } from "../../shared/rpc";
import {
  batchIsSolvent,
  BATCH_SEND_MAX_TX_BYTES,
  measureWalletSendWireBytes,
  solTransferLamports,
} from "./batch-pack";
import { compileWalletSendInstructions, prepareWalletSendLeg, resolveHomeTokenRowForSend } from "./wallet-begin-send";
import type { WalletSendContext } from "./wallet-send-gate";

export async function buildQueuedBatchGroup(
  ctx: WalletSendContext,
  group: BatchSendGroupLeg[],
  recipient: string,
  requestId: string,
): Promise<{ txBytes: Uint8Array } | { code: string }> {
  const prepared = [];
  for (const leg of group) {
    const row = await resolveHomeTokenRowForSend(ctx.rows, leg.tokenId);
    if (!row) return { code: "INVALID_PAYLOAD" };
    const one = await prepareWalletSendLeg(ctx.settings, ctx.kp, row, leg.amountUi, recipient);
    if ("code" in one) return one;
    prepared.push({ row, ...one });
  }
  const rpc = solanaRpcForUrl(ctx.settings.rpcUrl);
  const latest = await rpc.getLatestBlockhash({ commitment: "confirmed" }).send();
  const priority = BigInt(ctx.settings.defaultPriorityFeeLamports);
  const payer = address(ctx.kp.address);
  const measured = measureWalletSendWireBytes(
    payer,
    prepared.flatMap((item) => item.instructions),
    latest.value.blockhash,
    latest.value.lastValidBlockHeight,
    priority,
  );
  if (measured > BATCH_SEND_MAX_TX_BYTES) return { code: "INVALID_PAYLOAD" };
  const balance = BigInt((await rpc.getBalance(payer, { commitment: "confirmed" }).send()).value);
  const solvent = batchIsSolvent({
    solBalance: balance,
    solTransferLamports: solTransferLamports(prepared),
    groupCount: 1,
    missingAtaRentLamports: prepared.reduce((sum, item) => sum + item.missingAtaRent, 0n),
    reserveLamports: solReserveLamports(priority),
  });
  if (!solvent) return { code: "INSUFFICIENT_FUNDS" };
  const compiled = await compileWalletSendInstructions(
    ctx.settings,
    ctx.kp,
    prepared.flatMap((item) => item.instructions),
    requestId,
  );
  if ("code" in compiled) return compiled;
  if (compiled.txBytes.length > BATCH_SEND_MAX_TX_BYTES) return { code: "INVALID_PAYLOAD" };
  return compiled;
}
