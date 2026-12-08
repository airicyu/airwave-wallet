/**
 * Resolves one `.sns` name through SNS SDK Proxy v2.
 * Does not sign, write storage, or send the selected RPC URL.
 */
import { finishedSnsName } from "../../shared/sns/sns-name";
import type { ExtensionRequest, ExtensionResponse } from "../../shared/protocol";
import { respond } from "../messaging";
import { readSettings } from "../storage";
import { ownerFromSnsProxyBody } from "./sns-proxy";

const PROXY_RESOLVE = "https://sdk-proxy-v2.sns.id/resolve/";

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
    const response = await fetch(PROXY_RESOLVE + encodeURIComponent(domain));
    if (!response.ok) return fail(req, "SNS_NOT_FOUND", "Name not found");
    const owner = ownerFromSnsProxyBody(await response.json());
    if (!owner) return fail(req, "SNS_NOT_FOUND", "Name not found");
    return respond({
      kind: "airwave-ext-res",
      requestId: req.requestId,
      ok: true,
      result: { address: owner },
    });
  } catch {
    return fail(req, "SNS_NOT_FOUND", "Name not found");
  }
}
