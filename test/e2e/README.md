# Airwave e2e

可重複劇本在 `scenarios/`。執行者是能操作 Chrome 的 agent（或人工），步驟見 [`.agents/skills/e2e-wallet/SKILL.md`](../../.agents/skills/e2e-wallet/SKILL.md)。

## 兩種後端（不要混用）

| 角色 | 位址 | 負責什麼 |
| --- | --- | --- |
| `solana-test-validator` | `http://127.0.0.1:8899` | **Solana JSON-RPC**（餘額、airdrop、送交易、確認）。每則劇本用 `bun run e2e-validator` **重置**帳本，再用 `solana airdrop` 等把狀態準備好。 |
| mock server | `http://127.0.0.1:8787` | **外掛 HTTP only**：Helius 活動、Jupiter token search、OpenRouter AI，以及「另一叢集」的 `getLatestBlockhash` / `isBlockhashValid`。回應來自合成 fixture，見 [`fixtures/`](./fixtures/)。 |

不要把 Solana 主叢集 RPC mock 掉——那是 validator 的工作。不要把外掛 API 打到真網——那是 mock 的工作。

**執行期 mock 資料**在 [`fixtures/`](./fixtures/)（合成、可編輯）。可選 `AIRWAVE_E2E_FIXTURES` 覆寫根目錄。

開跑前：

```text
bun run e2e-preflight
```

## 啟動順序

1. `bun run e2e-mock`（長駐）
2. `bun run test-web`（長駐；必要時 `--host 127.0.0.1`）
3. 載入本倉庫建置的未封裝擴充：`wallet/dist`
4. **每一則需要 validator 的劇本**：用 prep **重置帳本並只 airdrop 一次**（不要手動連 airdrop 兩次）

```text
bun run e2e-mock
bun run test-web
bun run e2e-prep -- <錢包地址>          # 預設 --reset + airdrop 2 SOL 一次，並印餘額
# bun run e2e-prep -- <地址> --sol 2 --no-reset   # 僅補一次 airdrop、不重置
```

也可手動：`bun run e2e-validator`（長駐）再 `solana airdrop 2 <地址> --url http://127.0.0.1:8899`，但**同一則劇本只 airdrop 一次**，開跑前用 `getBalance`／Side panel Refresh 確認餘額。

`04`（Helius 活動）不需 validator airdrop。此則目前 blocked：Activity 固定打 `https://api.helius.xyz`，無法對本地 mock 通過。要等錢包有 Helius API origin 的 Debug 覆寫（如同 Jupiter、OpenRouter）才能再跑。

### Chrome／解鎖／Side panel

- 解鎖密碼永不寫進倉庫或劇本；由執行端 out-of-band 提供。自動化填密對 `chrome-extension://` 通常無效，**Unlock 需人手**（或等同的本機操作）。
- 解鎖後、開跑前核對設定：Cluster／Devnet RPC `http://127.0.0.1:8899`、Debug On、Mainnet blockhash／Jupiter／OpenRouter 指向 mock `8787`；Helius 欄位是 API key，不要設成 `http://127.0.0.1:8787`（該值不會當 host 用，Activity 不會打到 mock）；**預設優先費必須是 `5000`**（尤其 scenario 07；若曾改成 25000 等會 FAIL）。
- 用**真正 Side panel**：工具列 popup 到 Home 後按 `#btn-shell-to-sidebar`（`chrome.sidePanel.open`）。不要把 `chrome-extension://…/sidepanel` 當普通分頁開，也不要開裸 popout／approval URL——否則連線／簽名殼會壞掉。
- 首頁餘額以 Refresh 後為準；validator 剛 reset／airdrop 後舊數字可能還掛在畫面上。

## Mock 固定 blockhash

Mock 的 `getLatestBlockhash` 固定回 `11111111111111111111111111111111`（合法長度；validator 上 `isBlockhashValid` 為 `false`，mock 上為 `true`，給 cluster 不符劇本用）。CORS 允許 `solana-client` header（test-web 會帶）。

## 錢包設定（每則劇本開始前）

- Cluster：Devnet（活動劇本除外）
- Devnet RPC：`http://127.0.0.1:8899`（validator）
- 自訂 Mainnet RPC 可保留；cluster 不符探針只要 Debug 開且 Mainnet blockhash RPC 已填，就走該欄位
- Debug mode 開
- Mainnet blockhash RPC：`http://127.0.0.1:8787`（mock；僅外掛探針。已填時優先於已就緒的自訂 Mainnet RPC）
- 需要代幣名稱時，Jupiter API URL：`http://127.0.0.1:8787`
- 需要簽交易 AI 時，OpenRouter base URL：`http://127.0.0.1:8787`
- Helius 欄位是 API key。不要把 Helius API URL 設成 `http://127.0.0.1:8787`；該值不會當 host 用，Activity 不會打到 mock。

`test-web` 預設仍可能打公開 Devnet。劇本要加：`http://127.0.0.1:5173/?rpc=http://127.0.0.1:8899`。Cluster 不符再加 `&otherRpc=http://127.0.0.1:8787`。

不要點 test-web 的「危險樣本」，也不要在錢包裡核准：`#sign-tx-suspicious`、`#sign-tx-nonce`、`#sign-tx-steal`。沒有劇本使用它們。若簽名字畫面已打開，按拒絕。

## Scenario 15–19（SNS 收款，0.62.0）

- `sns.resolve` 使用**目前選中叢集**的 RPC，不是 `:8787` mock，也沒有 Debug 覆寫。標準設定是 Devnet `http://127.0.0.1:8899`，本機 validator 沒有 SNS 紀錄，所以 `16` 驗「完成的 `.sns` 名稱維持 `Address : -`」，`19`（成功解析、送出再用一次 resolve）保持 blocked。
- 公開／私密 Send 的收款欄 placeholder 是 **Address or name.sns**（語言 English）。未解析時，欄位下方固定標籤 **Address :**，然後是字元 `-`。有效 base58 會立刻出現淺藍 pill（前 4 + `…` + 後 4）；`.sol` 與未完成名稱不會解析。
- 地址簿新增畫面的欄位標籤仍是 **Address**，不是 catalog 裡未掛上畫面的 `addressCards.targetSns`。`.sns` 名片只存名稱，列表顯示該名稱、沒有 copy。測完刪掉 e2e 名片。
- 解鎖後不要重載擴充，因此 `17` 不驗「重開擴充後仍在」。
- 跑 `12`／`13` 時，Send 表單在收款欄下方會多出這條 resolved line；貼上有效地址就會看到 pill。送出路徑會先走 `confirmForSubmit`。

## Scenario 20–21（簽名失敗 sheet 與 BlockhashNotFound，0.63.0）

- 失敗的 sign simulation 在 expected-changes 卡上顯示 **Failure details** 按鈕（`.delta-fail-open`），不再用 inline `<details>`。按下去會開蓋住 sign shell 的 sheet（`.sim-fail-veil`），標題 **Failure details**，log 是打開當下的 snapshot；× 的 aria-label 是 **Close failure details**。語言請用 English。
- Sheet 開著時 3 秒 auto-sim 不重畫卡面、也不改 sheet 文字；關閉後會跑一次 auto-sim。`#sign-tx-fail`（自轉 10 SOL）用來觸發一般模擬失敗（帳戶約 2 SOL 即可）。
- `err` 為 `BlockhashNotFound` 後，該筆核准的 3 秒 refresh 停下；**Retry** / Apply CU 仍可 simulate。Cluster-mismatch 探針與 Approve 鎖定規則不變。觸發用 `#sign-tx-cluster-mismatch` + `otherRpc` mock（與 `06` 相同），不要為了這則改 test-web。
- Wallet-send 狀態失敗 disclosure 仍是 inline，不在這兩則範圍。不要點危險樣本。

## Scenario 22–26（Tokens-tab 批次送出與共用金額卡，0.64.0）

- Tokens 分頁在代幣列表上方多了置中的 **Send** 與 **Shield** 兩個 80×72 方塊（`.privacy-actions .token-detail-action`）。Send 開 `#screen-batch-send-pick`（標題 **Choose tokens**），有 **Select all** 三態勾選（空、橫線、勾）；橫線按下去全選，勾選狀態按下去清空。**Next** 沒選時停用。Shield 開與 Private balances Shield 相同的 `shield-pick`。
- 金額畫面 `#screen-batch-send`（標題 **Send**）：收款欄 `#batch-recipient` 在最上面，下面每個選取的代幣一張金額卡 `.batch-send-card`（依列表順序）。卡片有金額輸入（aria-label **Amount**）、**50%**、**Max**（英文；roadmap 寫 All）、滑桿（1% 一格）與右側百分比。空的金額會預填該卡全部可花餘額；SOL 的可花餘額是餘額減一次手續費保留（5,000 + 優先費 5,000 = 0.00001 SOL）。
- 0.64.0 移除了 token-detail Send 的 `#send-amount`、`#send-half`、`#send-max`、`#send-balance`；token-detail Send、Private Send、Shield 都改用同一張金額卡，收款欄移到卡片上方。`12`／`13`／`15` 已改指向卡片輸入；預填的全部可花餘額要改成 `0.1` 再送。
- 批次金額畫面的 Confirm 只看收款是否解析出地址就啟用；金額全是 0 或空時按下去會留在畫面並顯示 **Invalid amount or token data**。
- 只有一個正數金額：走既有 `wallet.beginSend`（`24`）。多個代幣塞得進一筆交易：`wallet.beginBatchSend` 回 `single`，沒有確認畫面（`25`）。需要多筆交易：先出現 `#screen-batch-send-confirm`（標題 **Confirm send**，dock 有 **Reject** `#dock-secondary` 與 **Confirm**），Confirm 後一筆一筆走既有 approval（`26`）。
- 多筆交易門檻（收款方沒有該代幣帳戶，所以每腿含建立 destination ATA）：7 個不同 SPL 約 1157 bytes，8 個約 1282 bytes，上限 1232。所以 `26` 需要 SOL 之外至少 8 個 SPL。box 本機 validator 已在 2026-12-08 為 Imported 1 鑄了 8 個 SPL（各 100），清單在 `/workspace/e2e-064/spl-mints.txt`。**不要 reset 帳本**，否則這些代幣會消失；補 SOL 只用 `bun run e2e-prep -- <地址> --no-reset`。鑄幣時一定加 `--url http://127.0.0.1:8899`（box 的 `solana config` 預設是公開 mainnet）。
- Private Send 的 **This address is not registered** 移到 resolved line 正下方（`p.error.resolved-note`），`18` 已更新。

## Scenario 07（v1）

- 需要能接受 v1 交易的本機 validator：Solana CLI / Agave **4.2+**（`enable_tx_v1`；本機已用 4.3.x 驗證過）。
- 錢包設定裡的預設優先費必須出廠 `5000`（步驟 1 驗「交易內已帶 5000、未被設定覆寫」；步驟 2 才驗省略優先費時帶入設定預設值）。若設定裡是別的數字（例如 `25000`），先改回再跑，否則整則 FAIL。
- 每則前用 `bun run e2e-prep -- <地址>`（或等效 reset＋**單次** airdrop），不要在 prep 之外再 airdrop。
- test-web 按鈕：`Sign transaction（v1）`、`…省略優先費`、`…優先費 0`、`…省略 CU limit`、`…已有簽章`、`signAndSendTransaction（v1，錢包代送）`。

## Scenario 格式

行為劇本是 `scenarios/` 的短步驟（`01`–`26`；`04` 與 `19` 目前 blocked），判定只看該檔的 **Pass** 段。一律在 Side panel 跑，不要為 popup 再複製一篇。`11`–`14` 覆蓋 0.61.0 錢包發起交易的自動確認（設定列、Send 自動確認、關閉時的 Confirm send 標題，以及網站簽名請求仍走原審批畫面）。`15`–`18` 覆蓋 0.62.0 的收款列與地址簿：公開 Send 對地址／部分字串／`.sol` 的即時列、本機 validator 上無法解析的 `.sns`、地址與 `.sns` 名片，以及 private Send 同一列。`19` 是成功解析路徑，blocked：`sns.resolve` 走目前叢集 RPC，本機 `8899` 沒有 SNS 紀錄，`:8787` mock 也不在這條路上。 `20`–`21` 覆蓋 0.63.0：失敗詳情 sheet（暫停／恢復 auto-sim）以及 `BlockhashNotFound` 停掉 3 秒 refresh（Retry 仍可 simulate；cluster-mismatch 規則不變）。 `22`–`26` 覆蓋 0.64.0：Tokens 分頁 Send／Shield 方塊與批次挑選、共用金額卡與收款在卡片上方、單腿與單筆交易批次、多筆交易的確認畫面與逐筆 approval。

## 視覺檢查

畫面清單只在 [`visual/matrix.yaml`](./visual/matrix.yaml)。做法見 [`visual/README.md`](./visual/README.md)：對著 `refs/` 看該 shot 的 `look`，不對整張圖做像素比對。Side panel 高度、地址、SOL 數字可以不同。`look` 不符就向 maintainer 匯報，確認後才換金樣。

## 已知限制

- 真實 docked Side panel 難被一般 Playwright 掛上；agent／人工點 UI 即可。

