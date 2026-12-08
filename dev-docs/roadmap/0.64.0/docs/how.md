# 0.64.0 how

Direction for implementation. The requirement is [INDEX.md](../INDEX.md).

## Commands

Register these on `wallet/src/shared/protocol/commands.ts` and `wallet/src/background/handlers/wallet-dispatch.ts`. No new storage key. `WalletAction` is unchanged.

`wallet.beginBatchSend`

```ts
type BeginBatchSendPayload = {
  legs: { tokenId: string; amountUi: string }[];
  recipient: string;
};

type BeginBatchSendResult =
  | { kind: "single"; requestId: string }
  | {
      kind: "batch";
      batchId: string;
      groups: [
        { tokenId: string; symbol: string; amountUi: string }[],
        { tokenId: string; symbol: string; amountUi: string }[],
        ...{ tokenId: string; symbol: string; amountUi: string }[][],
      ];
    };
```

`wallet.queueBatchSend`

```ts
type QueueBatchSendPayload = { batchId: string; settledRequestId?: string };

type QueueBatchSendResult =
  | { kind: "queued"; requestId: string }
  | { kind: "done"; sent: number };
```

`wallet.cancelBatchSend`

```ts
type CancelBatchSendPayload = { batchId: string };
type CancelBatchSendResult = { sent: number };
```

A batch id from the popup is accepted only when the service-worker map still has that entry, or when a cancel receipt for that id still exists. One positive leg never calls `wallet.beginBatchSend`. The popup calls the existing `wallet.beginSend`.

## Service worker

- `wallet/src/background/send/wallet-send-gate.ts` exports the unlock, active account, sign gate, signing role, and RPC checks that `handleBeginSend` already runs. `handleBeginSend` calls it. Its pending record and error codes stay as they are.
- `wallet/src/background/send/wallet-begin-send.ts` exports the per-leg instruction assembly public Send already uses (SOL transfer, or create-destination-ATA plus `transferChecked`, including Token-2022). `buildWalletSendTransaction` calls that helper and still applies today’s one-reserve comparison itself.
- `wallet/src/background/send/batch-pack.ts` orders legs as the popup sent them, which is `homeTokenRows` order. It compiles version-1 messages the same way `buildWalletSendTransaction` does and splits on `encodeWireTransaction(tx).length > 1232`. It exports `batchIsSolvent`.
- `wallet/src/background/send/batch-send-stash.ts` keeps the plan in service-worker memory. The record is `confirm`, `queued` with a `requestId`, or `done`. `wires` are not stored. `clearBatchSends` runs from `clearUnlockedMemory` in `wallet/src/background/session/session.ts`.
- `wallet/src/background/wallet/commands/batch-send-command.ts` handles begin, queue, and cancel. It does not sign. One packed group is inserted with the same pending fields as `handleBeginSend` (`kind` `walletSend`, origin `airwave:wallet`, `walletAction` `send`) and is not stashed. Two or more groups are stashed only after `batchIsSolvent` passes. Queue rebuilds the next group only.
- `runWalletSendAfterApprove` is the settle path that already broadcasts a `walletSend` and reports `notify.settled`. When the settled `requestId` is the one stored on the queued batch and that group is the last, that path marks the stash `done` with the broadcast count and inserts no further pending. The popup still does not call `wallet.queueBatchSend` for that last success.

Pending stays in the service worker. Do not write the plan or the draft to `chrome.storage`.

## Popup

- `wallet/src/popup/HomeViews.tsx` adds the Tokens-tab Send row, using `.privacy-actions` and `.token-detail-action`, and the three views: `batch-send-pick`, `batch-send`, `batch-send-confirm`. Recycle and refresh stay in the tab header.
- `wallet/src/popup/types.ts` and `wallet/src/popup/runtime.ts` add those views, their title keys, and back parents: pick to `home-token`, amount to pick, confirm to amount. `send-approval` stays parented at `token-send`. An open batch session installs a back override while an approval from this flow is showing.
- `wallet/src/popup/send/batch-send-draft.ts` holds the selected ids, amount strings, recipient, and label in popup memory. Header Back from the amount screen to the pick clears the amount strings and leaves the selection and recipient. A card with no stored amount opens at all of its spendable.
- `wallet/src/popup/send/batch-send-session.ts` holds `{ batchId, sent, groupCount }` after the first successful queue. `groupCount` is `groups.length` from the begin result. `sent` starts at 0. It holds no wire bytes. Each approval success adds one to `sent` and calls `wallet.queueBatchSend` only when `sent < groupCount`. When `sent === groupCount`, that success clears the session and does not call `wallet.queueBatchSend`.
- `wallet/src/popup/send/SendAmountCard.tsx` is the amount card for the batch amount screen, token-detail Send, Private Send, and Shield. Token-detail Send and Private Send put the recipient block above that card. An empty amount draft on those screens, and an empty Shield amount, opens at all of that screen’s spendable balance. Private Send’s card balance is the private balance. Shield’s card balance is the public-send slice.
- `SendPickScreen` checks the private-send return flag, then a batch return flag, then today’s public Send return. While the batch flag is set, Back and a chosen row both write the batch draft and return to `batch-send`.
- `ApprovalHost` reads the batch session before the current success and reject paths. No session keeps today’s public Send routing. A session is set only after the first successful queue and holds `{ batchId, sent, groupCount }`. It is cleared when confirm is abandoned, when an approval from this flow is rejected or goes Back, when the last success opens Tokens, when a mid-wave reject opens Tokens, when the active account changes, and when the wallet locks. The last success does not call `wallet.queueBatchSend`. An active-account change calls `wallet.cancelBatchSend` while a `batchId` is still held, then leaves the batch views or `send-approval`. The existing leave still aborts the open pending. Lock clears this popup session as well as the stash. A later public Send has no batch session, so it does not call `wallet.queueBatchSend`. A later queue returns the stored `{ kind: "done", sent }` or `BATCH_NOT_READY` and inserts no pending record. A rebuild that is over 1232 bytes, or a per-group solvent failure, inserts no pending record and takes the same mid-wave ending.
- Leaving the pick, amount, or confirm views for somewhere outside that flow, `send-pick`, and `send-approval` clears the batch draft. The existing public Send draft clear is unchanged.
- New catalog keys go in `wallet/src/shared/i18n/messages/nav.ts` and `home.ts` for `zh-Hant`, `zh-Hans`, and `en`.
- Slider and card rules go in `wallet/src/popup/styles/send.css`.

## Action chrome

- `wallet/src/popup/styles/home.css` holds `.token-detail-action`: `display: flex`, `flex: 0 0 80px`, 80×72, column, `align-items: stretch`, `justify-content: center`, gap 4px, padding 8px 4px, 1px `--stroke`, radius 8px, `--fill`, 13px, weight 500, `line-height: 1.1`, `white-space: normal`, centered text. The svg is `align-self: center`, 20px, `--accent`. Hover uses `--accent-dim` and mixes 6% `--text` into `--fill`. Press scales to 0.94. Reduced motion clears that scale.
- `wallet/src/popup/styles/controls.css` — `.privacy-actions` is a centered row, `flex-wrap: nowrap`, gap 8px.
- Tokens-tab Send does not use a full-width override. There is no `.batch-send-entry`.
- The label stays a text node beside the icon. Stretch gives it the button's content width so `Merge UTXO` wraps. The box does not grow.

## Tracks

Track 1 is the Tokens-tab Send row, the pick, the amount cards, and a submit that has one positive leg or packs to one transaction. That path ends in the existing `send-approval` behavior. Its checks are the pack split for one wire, the zero-drop single-leg result, and `kind: "single"` with one pending and no stash.

Track 2 is `batchIsSolvent`, the multi-group stash, the confirm screen, and `queueBatchSend` / `cancelBatchSend` through `ApprovalHost`. Its checks are the multi-wire split, the solvent cases, `kind: "batch"` with an empty pending map, the idempotent queue, cancel-before-queue, and the lock clear.

## Checks

From `wallet/`:

- `npm run typecheck`
- `npx tsx --test src/background/send/batch-pack.test.ts src/background/send/batch-send-stash.test.ts`

The tests assert return values and the pending map. They do not call `resolvePending`.

Track 1:

- Two small legs can be one wire. Legs stay whole and stay in input order.
- A payload of `0` plus one positive amount is a single-leg result for that positive token only. All zeros insert no pending record.
- Opening one built group returns `kind: "single"` and one `walletSend` pending with `walletAction` `send`. The stash has no entry.

Track 2:

- Enough legs to pass 1232 bytes return two or more wires, each at most 1232, in input order, with no leg split across wires.
- `batchIsSolvent` is true when the balance equals the SOL transfer plus one reserve, and false for that same balance with two groups. It is false when the transfer and one reserve fit but the ATA rent does not.
- Opening two groups returns `kind: "batch"` and an empty pending map. The first queue inserts one pending. A second queue with no settled id returns that same `requestId`. Cancel before any queue leaves the pending map empty, and a later queue returns `BATCH_NOT_READY`.
- After `clearBatchSends`, `wallet.queueBatchSend` for the old id inserts no pending record and does not sign.

Then the INDEX hand test.
