/**
 * Full-screen failure-log sheet on the sign shell, opened from the expected-delta card.
 * Does not run simulation. Sign-tx auto-sim reads isFailDetailSheetOpen and skips while this sheet is up.
 *
 * The log is the text captured when the sheet opens. A later simulation must not rewrite it.
 */
import { copyPublicKeyWithFeedback, COPY_ICON_SVG } from "../shared/marks";
import { t, type UiLocale } from "../shared/i18n";

let open = false;
let onClosed: (() => void) | null = null;
let veilEl: HTMLElement | null = null;
let lockedScroll: HTMLElement | null = null;

export function isFailDetailSheetOpen(): boolean {
  return open;
}

export function setFailDetailSheetOnClosed(handler: (() => void) | null): void {
  onClosed = handler;
}

function onEscape(event: KeyboardEvent): void {
  if (event.key !== "Escape" || !open) return;
  event.preventDefault();
  closeFailDetailSheet();
}

function unlockScroll(): void {
  if (!lockedScroll) return;
  lockedScroll.style.overflowY = "";
  lockedScroll = null;
}

function removeSheet(): void {
  veilEl?.remove();
  veilEl = null;
  unlockScroll();
  document.removeEventListener("keydown", onEscape);
}

export function closeFailDetailSheet(): void {
  if (!open) return;
  open = false;
  removeSheet();
  onClosed?.();
}

/** Drops the sheet without starting the simulation that a user close would start. */
export function dismissFailDetailSheet(): void {
  open = false;
  removeSheet();
}

export function openFailDetailSheet(from: HTMLElement, text: string, locale: UiLocale): void {
  if (open) return;
  const host = from.closest(".approval-sign-shell");
  if (!(host instanceof HTMLElement)) return;
  open = true;

  const pane = host.querySelector(".approval-sign-scroll");
  if (pane instanceof HTMLElement) {
    lockedScroll = pane;
    pane.style.overflowY = "hidden";
  }

  const veil = document.createElement("div");
  veil.className = "sim-fail-veil";
  const sheet = document.createElement("div");
  sheet.className = "ai-sheet";
  const head = document.createElement("div");
  head.className = "ai-sheet-head";
  const title = document.createElement("h3");
  title.textContent = t(locale, "sim.failDetails");

  const copyBtn = document.createElement("button");
  copyBtn.type = "button";
  copyBtn.className = "icon-btn";
  const copyLabel = t(locale, "common.copy");
  copyBtn.title = copyLabel;
  copyBtn.setAttribute("aria-label", copyLabel);
  copyBtn.innerHTML = COPY_ICON_SVG;
  copyBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    void copyPublicKeyWithFeedback(copyBtn, text, locale);
  });

  const close = document.createElement("button");
  close.type = "button";
  close.className = "ai-sheet-close";
  close.setAttribute("aria-label", t(locale, "sim.closeFailDetails"));
  close.textContent = "×";
  close.addEventListener("click", () => {
    closeFailDetailSheet();
  });

  head.append(title, copyBtn, close);
  const pre = document.createElement("pre");
  pre.className = "sim-fail-log";
  pre.textContent = text;
  sheet.append(head, pre);
  veil.append(sheet);
  host.append(veil);
  veilEl = veil;
  document.addEventListener("keydown", onEscape);
  close.focus();
}
