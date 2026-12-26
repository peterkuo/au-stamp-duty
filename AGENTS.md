# au-stamp-duty 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 每次施工先依共用開工流程檢查規範更新。已登記時從共用庫執行 `node tools/audit.mjs changes au-stamp-duty`，核對收件匣和適用範圍。無可靠基準時重讀完整原文。再按固定順序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/RIGHTS.md` 和 Git 工作區；預設嚴格隔離不讀其他專案。保留既有修改。使用者說「`收尾`」時依共用庫標準收尾 SOP 一次完成交接、未提交盤點、釋鎖與共通規範建議。新偏好依共用流程維護，不在多個專案重複改寫。
- 只有本產品負責窗口可依授權改本產品。直接討論、指定文件化、疑慮、取捨與回顧依共用庫的私人工作紀錄規範辦理。跨案問題回報，不代改其他 App。
- 每次交付內容修改後先核對 `origin/main`，第一次預覽前執行 `node tools/prepare-preview.mjs` 編下一版並建置單檔，再跑 `node --test tools/verify.mjs`，確認離線檔與來源同步。用 `node tools/preview.mjs` 預覽。

## 本專案特有規範與地區分類（AU / (A) 類硬地區限定）

- **地區分類**：本專案屬於 `webapp-kit/languages.md` 定義之 **(A) 類硬法規／硬格式地區限定 App**，地區代碼（ISO 3166-1 alpha-2）為 **`AU`**（Australia），公開清單 `webApps` 投遞標記為 `data-region="AU"`。
- **語系政策**：依派工規格，Beta 期內文 UI 支援 `[en]`（其餘首選語系自動回退 `en`），介面與「？」說明頁清楚標示適用國家（Australia / `AU`）；公開清單 `tools/directory-names.json` 已填齊全部 18 語系簡短在地名稱並註明適用澳洲（Australia）。
- **目前版號狀態**：首版標記為 `v001 · Beta`（`version.js` 為 `v001`，頁首低調純文字顯示 `v001 · Beta by TaiOne`）。
- **雙導流與免責底線**：
  - 作品主頁連結（`id="moreApps"`）只放「？」彈窗底部（`#feedback` 旁），不放主頁；`offline.html` 保留並列入 `tools/verify.mjs` 精確白名單。
  - 分享按鈕（`id="shareBtn"`）依 R053 放主頁結果高動機處。
  - 主畫面結果區與「？」說明頁須清楚標示「僅供本機試算參考，非正式法律／稅務／財務意見」與 2025–2026 官方稅務局常數來源。
