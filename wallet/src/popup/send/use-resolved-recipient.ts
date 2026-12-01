/**
 * Turns the recipient field into the address shown on the resolved line.
 * Does not build or submit a transaction.
 */
import { useEffect, useRef, useState } from "react";
import { parsePublicKeyBase58 } from "../../shared/accounts";
import { sendExtensionRequest } from "../../shared/protocol";
import { finishedSnsName } from "../../shared/sns/sns-name";

const RESOLVE_GAP_MS = 1000;

export function useResolvedRecipient(raw: string): {
  address: string | null;
  confirmForSubmit: () => Promise<string | null>;
} {
  const [address, setAddress] = useState<string | null>(null);
  const rawRef = useRef(raw);
  const addressRef = useRef<string | null>(null);
  const resolvedFor = useRef<string | null>(null);
  const lastLookupAt = useRef(0);
  rawRef.current = raw;
  addressRef.current = address;

  useEffect(() => {
    const direct = parsePublicKeyBase58(raw.trim());
    if (direct) {
      resolvedFor.current = null;
      setAddress(direct);
      return;
    }
    const name = finishedSnsName(raw);
    if (!name) {
      resolvedFor.current = null;
      setAddress(null);
      return;
    }
    if (resolvedFor.current !== name) setAddress(null);
    let cancelled = false;
    const wait = Math.max(0, RESOLVE_GAP_MS - (Date.now() - lastLookupAt.current));
    const timer = window.setTimeout(() => {
      lastLookupAt.current = Date.now();
      void sendExtensionRequest("sns.resolve", { domain: name }).then((res) => {
        if (cancelled || finishedSnsName(rawRef.current) !== name) return;
        if (!res.ok) {
          setAddress(null);
          return;
        }
        const next = (res.result as { address?: string }).address ?? null;
        if (finishedSnsName(rawRef.current) !== name) return;
        if (!next || !parsePublicKeyBase58(next)) {
          resolvedFor.current = null;
          setAddress(null);
          return;
        }
        resolvedFor.current = name;
        setAddress(next);
      });
    }, wait);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [raw]);

  async function confirmForSubmit(): Promise<string | null> {
    const current = rawRef.current;
    const direct = parsePublicKeyBase58(current.trim());
    if (direct) return direct === addressRef.current ? direct : null;
    const name = finishedSnsName(current);
    if (!name) return null;
    const res = await sendExtensionRequest("sns.resolve", { domain: name });
    if (finishedSnsName(rawRef.current) !== name) return null;
    if (!res.ok) {
      setAddress(null);
      return null;
    }
    const next = (res.result as { address?: string }).address ?? "";
    if (!parsePublicKeyBase58(next)) {
      setAddress(null);
      return null;
    }
    if (next !== addressRef.current) {
      resolvedFor.current = name;
      setAddress(next);
      return null;
    }
    return next;
  }

  return { address, confirmForSubmit };
}
