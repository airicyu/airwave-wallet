/**
 * The line under a send recipient field: catalog label, optional book icon, and the short address pill.
 * Does not resolve names. The caller passes the address already chosen for display.
 */
import { useEffect, useRef, useState, type JSX } from "react";
import { IconBook, IconCheck, IconCopy } from "../components/StrokeIcon";
import { shortAddr } from "../lib/format";
import { useT } from "../state/useT";

export function ResolvedRecipientLine({
  address,
  fromBook,
}: {
  address: string | null;
  fromBook: boolean;
}): JSX.Element {
  const { t } = useT();
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);
  useEffect(() => {
    return () => {
      if (timer.current != null) window.clearTimeout(timer.current);
    };
  }, []);
  return (
    <div className="resolved-target">
      <span className="resolved-label">{t("send.resolvedTarget")}</span>
      <span className="resolved-pill-group">
        {fromBook ? (
          <span className="resolved-book" title={t("addressCards.open")}>
            <IconBook size={14} />
          </span>
        ) : null}
        {address ? (
          <button
            type="button"
            className="resolved-pill"
            title={address}
            aria-label={t("common.copy")}
            onClick={() => {
              void navigator.clipboard.writeText(address).then(() => {
                setCopied(true);
                if (timer.current != null) window.clearTimeout(timer.current);
                timer.current = window.setTimeout(() => setCopied(false), 1600);
              });
            }}
          >
            <span>{shortAddr(address)}</span>
            {copied ? <IconCheck size={14} /> : <IconCopy size={14} />}
          </button>
        ) : (
          <span>-</span>
        )}
      </span>
    </div>
  );
}
