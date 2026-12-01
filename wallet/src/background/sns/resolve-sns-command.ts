/**
 * Resolves one `.sns` name with the selected cluster RPC.
 * Does not sign, write storage, or accept `.sol`.
 */
import { resolve } from "@solana-name-service/sns-sdk-kit";
import type { ExtensionRequest, ExtensionResponse } from "../../shared/protocol";
import { finishedSnsName } from "../../shared/sns/sns-name";
import { solanaRpcForUrl } from "../../shared/rpc";
import { respond } from "../messaging";
import { readSettings } from "../storage";

function fail(req: ExtensionRequest, code: string, message: string): ExtensionResponse {
  return respond({
    kind: "airwave-ext-res",
    requestId: req.requestId,
    ok: false,
    error: { code, message },
  });
}

export async function handleResolveSns(req: ExtensionRequest): Promise<ExtensionResponse> {
  const body = req.payload && typeof req.payload === "object" ? (req.payload as { domain?: unknown }) : {};
  const domain = typeof body.domain === "string" ? finishedSnsName(body.domain) : null;
  if (!domain) return fail(req, "INVALID_SNS", "Invalid .sns name");
  const settings = await readSettings();
  if (!settings.rpcUrl) return fail(req, "RPC_MISSING", "RPC is not set");
  try {
    const owner = await resolve({ rpc: solanaRpcForUrl(settings.rpcUrl), domain });
    return respond({
      kind: "airwave-ext-res",
      requestId: req.requestId,
      ok: true,
      result: { address: String(owner) },
    });
  } catch {
    return fail(req, "SNS_NOT_FOUND", "Name not found");
  }
}
