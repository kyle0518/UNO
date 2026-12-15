# UNO Web

**[Live Demo →](https://kyle0518.github.io/UNO/)** · 選「立即開局」直接對戰 3 位 AI，免登入。

網頁版 UNO：支援多種遊戲模式與自訂房規、區網多人連線（手機掃 QR Code 即開即玩）、戰績/排行榜/每日挑戰與重播檢視。AI 以搜尋演算為主：簡單（隨機）、普通（啟發式）、困難（記牌 + ISMCTS 蒙地卡羅搜尋）。

<p align="center">
  <img src="docs/screenshots/game-desktop-1280x800.png" width="74%" alt="桌機：輪到自己時，牌桌下方列出可出張數，亮牌上緣有可出標記">
  <img src="docs/screenshots/game-iphone13.png" width="21%" alt="手機：用左右箭頭切換可出的牌，抽牌與 UNO 按鈕維持可見">
</p>

## 選擇玩法

| 想做什麼 | 入口 | 需要伺服器？ |
| --- | --- | --- |
| 一個人試玩 | [線上單機版](https://kyle0518.github.io/UNO/) → **立即開局** | 不需要 |
| 自訂對局 | **快速 vs AI** → 選模式、人數、各座位難度及房規 → **開始對戰** | 不需要 |
| 與朋友同桌 | 自架版首頁 → **區網多人** → 建立房間、選公開房或輸入代碼 | 同一個 `uno-server` |
| 查排行榜、參加每日挑戰 | 自架版 → **區網多人**；登入後另有個人戰績 | 需要；資料不會同步到其他主機 |

GitHub Pages 顯示已部署版本，不會預覽其他分支。自架版首頁偵測到伺服器才顯示多人入口；單機不必等待連線。

### 試玩一局

1. 選 **立即開局**。預設是四人經典模式，對手使用標準難度、每人起手 7 張。初次開啟會顯示四步教學，可以跳過。
2. 例如桌面是紅色 9，紅色 3 或綠色 9 都能出。**輪到你** 下方會顯示可出張數，合法牌上有文字標記；沒有可出的牌就點 **抽牌**。左側手牌數按鈕可切換依顏色或數字排序。
3. 手機點一次選牌，再點一次或向上滑出牌；手牌太多可橫向捲動，或用牌桌下方的箭頭跳到下一張可出的牌。桌機可直接點牌。剩一張時記得喊 **UNO!**。
4. 一輪結束後按 **進入下一輪**，經典模式先累積到 500 分獲勝。要縮短練習，可從 **快速 vs AI → 房規與細節設定 → 單局決勝** 開局。結算後按 **看重播**，也可從首頁選 **上次對局** 回看。單機重播只保存在這個瀏覽器，最多 10 場。

| 鍵盤 | 操作 |
| --- | --- |
| ← / →、Home / End | 循環選擇可出的牌、跳到第一張或最後一張 |
| Enter、Esc | 打出已選牌、取消選牌 |
| D、U | 抽牌、喊 UNO（動作可用時） |
| 1–4 | 萬用牌選色，對應畫面上的數字 |

**設定** 可切換繁體中文／English、三種主題及色盲符號。完整規則和各模式差異見 [RULES.md](docs/RULES.md)。

## 從原始碼開始

在專案根目錄執行。需要 Bash、Rust stable（含 rustup）、C 編譯工具鏈、Node.js 與 `package.json` 指定的 pnpm 12.16.1。以下使用 Node 24、Rust 1.100.1、wasm-pack 0.15.1 測試。已有 wasm-pack 時可略過安裝步驟。

```bash
rustup target add wasm32-unknown-unknown
rustup component add rustfmt clippy
cargo install wasm-pack --locked
npm install --global pnpm@12.16.1
pnpm install --frozen-lockfile
./scripts/build-wasm.sh
pnpm -C apps/web build
cargo run --locked -p uno-server -- --host 127.0.0.1 --port 8787
```

打開 <http://127.0.0.1:8787/>，可以直接單機遊玩。編譯出的規則引擎在 `apps/web/src/wasm/pkg/`，網頁在 `apps/web/dist/`。另開終端機執行 `curl http://127.0.0.1:8787/api/rooms`，全新的空伺服器應回傳 `[]`。主機程式以 Ctrl+C 停止。

### 範例：兩個人與兩名電腦玩家

1. 開兩個獨立的瀏覽器設定檔（或一般視窗和無痕視窗），避免共用登入身分。
2. 房主從 **區網多人 → 建立房間** 輸入暱稱，保留四人公開房。建立後按「入座」。
3. 第二位玩家在 **區網多人** 選剛才的六碼房號，輸入另一個暱稱並入座。看不到新房間時按「重新整理」。私人房不在列表中，請用「加入房間」輸入代碼、貼上房間連結，或掃描房內 QR。貼連結僅取出房號，不會切換伺服器。
4. 房主可在各空位分別選難度，再按「加電腦」。座位填滿、兩位真人都按「準備」後，房主的「開始遊戲」才會啟用。開始後雙方選「進入遊戲桌」。

重新整理頁面時會用同一瀏覽器保存的身分恢復連線。已入座玩家意外斷線後有 60 秒可重連，逾時由電腦接手。所有真人（含觀戰者）都離線滿 5 分鐘後，伺服器移除該房；重新加入會取消此次倒數。房間狀態只在記憶體中，重啟主機不會恢復對局。

### 給同一個 Wi-Fi 的手機加入

上述 `127.0.0.1` 僅允許本機。要分享時，停止原本的程序，在**可信任的區網**使用下列指令，讓朋友以主機的區網 IP 或終端機的 QR 加入。這是 HTTP / WebSocket，未內建 TLS；不要直接轉發到公網。私人房只是隱藏列表，不是密碼保護。

```bash
./scripts/start.sh --host 0.0.0.0 --port 8787
```

也可用 `docker compose up -d --build`。Compose 採 host 網路，請先確認主機支援此模式，且允許 8787 連線。若無法加入，先確認手機與主機網路相通、沒有訪客網路隔離，並直接開啟主機的區網網址。

| 伺服器選項 | 環境變數 | 預設值 | 用途 |
| --- | --- | --- | --- |
| `--host` | `UNO_HOST` | `0.0.0.0` | 監聽位址，僅本機使用請明確指定 `127.0.0.1` |
| `--port` | `UNO_PORT` | `8787` | HTTP 與 WebSocket 共用 |
| `--data-dir` | `UNO_DATA_DIR` | `data` | SQLite 帳號及戰績；勿提交或公開 |
| `--web-dir` | `UNO_WEB_DIR` | `apps/web/dist` | 前端建置目錄 |
| `--models-dir` | `UNO_MODELS_DIR` | `models` | 選用模型與中繼資料；內建對手不需要模型檔 |

## 開發與驗證

```bash
./scripts/check.sh
# 瀏覽器整合測試：保持本機伺服器在 8787 執行，另外保留 4173 給 Vite
pnpm -C apps/web exec playwright install chromium
UNO_SCREENSHOTS_DIR="$(mktemp -d)" pnpm -C apps/web exec playwright test --project=chromium --workers=1
```

第一項檢查 Rust 格式、Clippy、工作區測試與前端 ESLint、型別和 Vitest。第二組透過 Chromium 驗證手機直橫向、長手牌、完整對戰到回放、多人連線與重連、私人房邀請、鍵盤焦點和無障礙。範例把畫面截圖存到暫存目錄，避免覆寫文件範例。**若沒有 8787 的伺服器，多人案例會跳過**。請用獨立測試資料目錄，例如在啟動命令後加 `--data-dir ./data/test`，避免測試訪客混入正式紀錄。

修改規則時請同步補上 Rust 測試。若變更共用介面，執行 `./scripts/gen-types.sh` 重新產生型別，不要手改產物。介面文字請同步維護繁體中文及英文。提交修改時附上重現步驟與實際執行的測試。字型、音效來源見 [CREDITS.md](CREDITS.md)；目前沒有涵蓋整個專案的根目錄授權檔。

## 線上單機版 (GitHub Pages)

本專案支援純靜態部署，可直接透過 GitHub Pages 線上遊玩完整單機版（包含 8 種模式、AI 對戰、音效、PWA 離線快取與本地重播）：

- **線上體驗網址**：`https://kyle0518.github.io/UNO/`
- **離線遊玩**：第一次需連線，等瀏覽器完成快取後再離線重開。離線只支援本機功能；清除網站資料會一併移除快取與本機重播。
- **本機建置 Pages 靜態包**：`./scripts/build-pages.sh`
- **自動部署**：已配置 GitHub Actions 工作流程（`.github/workflows/deploy.yml`），推送到 `main` 分支時會自動編譯 WASM 並發佈至 GitHub Pages。
- **SPA 路由支援**：內建 `.nojekyll` 與 `404.html` fallback，確保直接重新整理或分享子路由連結（如 `/rules`、`/settings`）時正常載入。

### 常用腳本
- `./scripts/setup.sh`：安裝 Rust 工具鏈、WASM target、`wasm-pack` 與 workspace 依賴。
- `./scripts/start.sh`：一鍵建置並啟動 `uno-server`（正式版）。
- `./scripts/check.sh`：執行 Rust / 前端測試、型別與 lint 檢查。
- `./scripts/build-pages.sh`：編譯 WASM 並建置可發佈至 GitHub Pages 的前端靜態檔案。
- `./scripts/gen-types.sh`：從 Rust 型別產生 TypeScript 型別到 `apps/web/src/generated/`。
- `./scripts/build-wasm.sh`：建置 `uno-wasm` 到 `apps/web/src/wasm/pkg/`。

## 文件

| 文件 | 內容 |
|------|------|
| [AGENTS.md](AGENTS.md) | 實作者工作守則 — **開工前先讀** |
| [docs/SPEC.md](docs/SPEC.md) | 產品規格、架構、設計系統與手機畫面規格 |
| [docs/RULES.md](docs/RULES.md) | 完整遊戲規則與各模式牌組、計分（引擎唯一依據） |
| [docs/INTERFACES.md](docs/INTERFACES.md) | Rust 型別、WASM API、WebSocket 協議與資料庫結構 |
| [docs/PLAN.md](docs/PLAN.md) | 逐任務實作計畫與驗收指令 |
| [docs/PROGRESS.md](docs/PROGRESS.md) | 實作進度追蹤 |

## 技術棧
Rust 規則引擎（`uno-core` → WASM / 原生伺服器）· 搜尋型 AI（`uno-bots`：Random / Heuristic / ISMCTS）· React 19 + Vite + Tailwind CSS 4 · axum + SQLite
