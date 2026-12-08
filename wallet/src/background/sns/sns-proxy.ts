/**
 * Reads an owner address from an SNS SDK Proxy v2 body.
 * Does not fetch. The resolve command owns the HTTP call.
 */
import { isAddress } from "@solana/kit";

export function ownerFromSnsProxyBody(body: unknown): string | null {
  if (!body || typeof body !== "object") return null;
  const record = body as { s?: unknown; result?: unknown };
  if (record.s !== "ok" || typeof record.result !== "string") return null;
  if (!isAddress(record.result)) return null;
  return record.result;
}
