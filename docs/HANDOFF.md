# au-stamp-duty 接手紀錄

## 專案定位與地區標記
- **產品名稱**：AU Stamp Duty & FHOG（中文：澳洲各州印花稅與首購優惠）
- **Slug / Folder**：`au-stamp-duty`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`AU`**（公開清單 `webApps` 投遞標記為 `data-region="AU"`）。
- **語系政策**：依派工規格，Beta 版產品內文 UI 支援 `[en]`（不支援之首選語系自動回退 `en`），介面與「？」說明頁清楚標示適用澳洲（`AU Only` / Australia）；`tools/directory-names.json` 已填齊全部 18 語系簡短在地名稱並註明澳洲地區。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首低調顯示 `v001 · Beta by TaiOne`）。

## 檔案分工、雙導流與離線機制
- 核心試算引擎：`calc.js`（涵蓋 NSW, VIC, QLD, WA, SA, TAS, ACT, NT 八州／領地 FY2025–26 印花稅級距、首購減免／滑動階梯、FHOG／HomeGrown 補助及外國買家附加稅）。
- 主畫面操作與跨州比較：`index.html`、`style.css`、`app.js`、`locales.js`。
- 雙導流設計：
  - **作品主頁連結（`id="moreApps"`）**：僅置於「？」彈窗底部 `#feedback` 旁（絕不放主頁），固定指向 `https://peterkuo.github.io/webApps/`。
  - **分享按鈕（`id="shareBtn"`）**：依 R053 置於主頁結果區高動機處，支援 `navigator.share` 與剪貼簿降級提示。
- 離線與更新：`sw.js`、`site.js`、`download.js`、`versions.js`、`tools/offline.mjs`、`tools/prepare-preview.mjs`；`offline.html` 為零 CDN 單檔並保留 `#moreApps` 與 `#feedback` 精確白名單，含完整 MIT License。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs au-stamp-duty --strict
node C:\projects\webApp\webapp-kit\tools\concurrency-gate.mjs acquire-slot "au-stamp-duty-dev" "stability-smoke" --max 3 --ttl 300
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs au-stamp-duty
node C:\projects\webApp\webapp-kit\tools\concurrency-gate.mjs release-slot <slotToken>
```

## GitHub 建倉與發布狀態（GH 單線解耦）
- **本機 Git 狀態**：已於獨立資料夾初始化 `main` 分支並完成乾淨本機提交（`v001 · Beta`）。
- **待辦交接**：**待 GH 發布員統一建倉（`peterkuo/au-stamp-duty`）、推送 `main`、啟用 GitHub Pages 與投遞 `directory-queue`（標註 `data-region="AU"`、`Beta` 標籤）**。
- **預計 Pages 正式網址**：`https://peterkuo.github.io/au-stamp-duty/`
- **Local 測試清單**：已透過 `catalog.mjs --add au-stamp-duty "AU Stamp Duty & FHOG"` 登記。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`192.png`、`512.png`）
- `node tools/prepare-preview.mjs`：PASS（`v001`，同步產出零 CDN 單檔 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 NSW/VIC/QLD/WA/SA/TAS/ACT/NT 八州印花稅與 FHOG 邊界測試、`(A)` 類 `en` 回退、18 語 `directory-names.json`、雙導流白名單 `#moreApps` + `#feedback`、SW 一致性與無孤兒控件）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs au-stamp-duty --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs au-stamp-duty`（於 concurrency-gate 保護槽位內執行並即時釋放）：PASS（5/5 gates：clean load、corrupt localStorage self-heal、3 viewports overflow/hit-test、offline op、rapid clicks）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「Local estimate only (Australia FY2025–2026 rules). Not official legal, tax, or financial advice.」。
- 法規基準：Revenue NSW（FY25–26 級距、FHBAS $800k–$1M / 素地 $350k–$450k、FHOG $10k ≤ $600k）、SRO VIC（一般與自住 ≤ $550k、FHB $600k–$750k、FHOG $10k ≤ $750k）、QRO QLD（2025-05 起首購新屋／素地全免、成屋 ≤ $700k–$800k、FHOG $30k < $750k）、RevenueWA（2026-05 統一 $600k/$800k FHOR、FHOG $10k ≤ $750k）、RevenueSA（首購新屋／素地全免、FHOG $15k）、SRO TAS（首購成屋 ≤ $750k 全免、FY25–26 FHOG $30k）、ACT Revenue Office（HBCS ≤ $1M、無 FHOG）、NT Territory Revenue Office（$50k HomeGrown Grant）。

## 已知限制與下一步
- 各州首購補貼與印花稅豁免附帶居住年限、公民／PR 身分、契約簽署日期等法定資格，且計算結果不含地政規費（Title/Mortgage registration fees）。
- 待轉正（移除 `Beta`）前可補齊全 18 語系 UI 與 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T19:35:40.661Z
- **GitHub 儲存庫**：https://github.com/peterkuo/au-stamp-duty（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/au-stamp-duty/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs au-stamp-duty --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
