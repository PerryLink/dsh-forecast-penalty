# dsh-forecast-penalty

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本地唯讀外掛
<!-- /automd:compat -->

## 簡介

`dsh-forecast-penalty` 是一款面向電力市場合約管理與考核結算崗的 DeepSeek Harness（DSH）純本地唯讀核查外掛。外掛讀取 JSON 或 YAML 格式的預測準確率考核台帳（表頭 + 每個考核期一行），依據隨附規則庫 `rules/forecast-penalty.yaml`（`FP-001`–`FP-007`）逐列核對考核對象與市場類型聲明、預測值可解析性、準確率定義式算術、考核費用算術、3 位大寫幣別代碼（GB/T 12406—2022）、考核期唯一性與備註欄佔位符殘留，輸出精確到列與欄的複核差異清單。

![dsh-forecast-penalty 工具卡片截圖](docs/assets/dsh-forecast-penalty-tool-card-2026-12-13.png)

## 快速上手

### 1. 安裝外掛

```bash
dsh plugin --profile <name> add dsh-forecast-penalty
```

### 裝完後第一句試試

> 用自帶樣例跑一次這項檢查，告訴我發現了幾條問題、分別是什麼級別。

*(自帶樣例路徑：`samples/quickstart/input/FP-001-unsafe.json`，零準備直接可測)*

### 2. 執行離線快速驗證

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

預期輸出摘要為 `forecast_penalty: 1 issue(s) — error 0, warn 1, info 0`（`skipped: 0`）。

![快速上手執行截圖](docs/assets/quickstart.png)

### 3. 在 DSH 工作階段中呼叫

```text
請用 forecast_penalty 核對 samples/quickstart/input/FP-001-unsafe.json 這份預測準確率考核台帳。
```

## 核心能力

- **7 條可配置考核台帳規則（`FP-001`–`FP-007`）**：涵蓋表頭考核對象/市場類型聲明、預測值數值解析、準確率定義式複算（`FP-003`）、考核費用複算（`FP-004`）、3 位大寫幣別代碼、考核期唯一性與備註欄佔位符排查。
- **可自訂公式引擎**：`FP-003` 與 `FP-004` 支援透過規則庫 `expression` 配置 `divide`、`product`、`sum`、`subtract`、`percent` 與 `scale` 算式及容差（`tolerance`），適配不同地區電力市場規則。
- **透明的 `skipped` 與嚴重級約束**：按欄核對的規則在材料缺欄時自報 `skipped[]`；本地配置公式規則封頂 `info`，原則推導規則封頂 `warn`。
- **相容千分位與百分號並保留原欄名**：自動解析帶千分位與 `%` 的數值儲存格，報告保留台帳原始欄名並附解析 `warnings`。

## 工作原理

![dsh-forecast-penalty 核驗流程圖](docs/assets/dsh-forecast-penalty-flow-v5-light.svg)

1. 透過 `file` 路徑或 `material` 內嵌文字唯讀載入 JSON/YAML 預測準確率考核台帳。
2. 歸一化表頭與列資料至 12 個規範欄目，保留台帳原始欄名。
3. 依序執行 `FP-001`–`FP-007`，按配置容差比對準確率與考核費用算式，輸出 `issues[]` 與 `skipped[]`。
4. 回傳 `markdown` 報告、`reportJson` 與 `summary` 彙總計數。

## 命令、工具與介面

外掛向 DeepSeek Harness 註冊 1 個唯讀工具（`R0` 級別）：

| 工具名 | 權限級別 | 主要作用 |
| --- | --- | --- |
| `forecast_penalty` | `R0`（純唯讀） | 讀取本地 JSON/YAML 預測準確率考核台帳並輸出逐列差異報告與彙總計數 |

完整工具參數、12 個規範欄位對應及 7 條規則配置請查閱 [docs/configuration.md](docs/configuration.md)。

## 配置

常用外掛配置項如下：

| 配置項 | 型別 | 預設值 | 說明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/forecast-penalty.yaml` | 規則庫檔案路徑（相對外掛套件根目錄） |
| `disabledRules` | `string[]` | `[]` | 停用的規則 ID 清單（寫入 `skipped`） |
| `onlyRules` | `string[]` | `[]` | 僅執行的規則 ID 清單；留空執行全部規則 |
| `skipNotes` | `string` | `""` | 附加在每條 `skipped` 原因後的機構備註 |
| `timeoutMs` | `number` | `120000` | 協作式逾時預算（毫秒） |

規則級參數詳見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **純唯讀與零外聯**：僅讀取呼叫端傳入的考核台帳，不修改原件、不寫入磁碟、不聯網、不呼叫模型。
- **屬於各地區電力市場規則而非統一國標**：準確率定義、豁免門檻、考核單價與結算口徑因省而異，外掛不內建任何市場單價，也不判定是否應予考核、豁免或申訴。
- **`FP-003` 出廠公式僅為佔位演示**：預設的 `預測值 ÷ 實際值 × 100`（容差 1.5 個百分點）僅示範公式機制，正式使用前必須替換為所在市場的真實定義式或停用 `FP-003`。
- **`FP-004` 考核基數由使用方填入**：預設核對 `考核費用 = 考核基數 × 考核單價`（容差 `0.01`），外掛不代為推導門檻或分檔電量基數。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`（純 ESM 模組）
- **參考標準**：GB/T 12406—2022《表示貨幣的代碼》（`FP-005`）；其餘規則依據電力市場考核辦法與併網調度協議原則

## 擴展與進階

- **替換為本省市場定義式**：複製 `rules/forecast-penalty.yaml`，修改 `FP-003` 的 `expression` 與 `tolerance`，再透過 `rulesFile` 指向新檔案即可生效。
- **分時段考核期適配**：同一考核期分時段分檔考核產生多列時，可使用帶時段後綴的考核期標識或停用 `FP-006`。
- **解除安裝**：執行 `dsh plugin --profile <name> remove dsh-forecast-penalty`。

## FAQ

**1. 為什麼 `FP-003` 提示準確率差異，但我按省內規則算是對的？**
`FP-003` 出廠公式僅是演示佔位式，並非任何省份的正式準確率公式；請將其 `expression` 替換為所在市場定義式，或透過 `disabledRules` 停用。

**2. 幣別欄寫「元」會被 `FP-005` 報出嗎？**
會。`FP-005` 預設按 GB/T 12406—2022 核對 3 位大寫字母代碼（如 `CNY`、`USD`），需要放寬時可修改規則庫中的 `pattern`。

**3. 缺少某欄時規則會靜默通過嗎？**
不會。按欄核對的規則（`FP-002`、`FP-005`、`FP-006`、`FP-007`）缺欄時均會寫入 `skipped[]` 並說明原因。

## 生態與互操作

本外掛隸屬於 PerryLink DSH 外掛家族，可與 `dsh-power-loss-split`、`dsh-power-ticket-check` 等電力與結算核查外掛協同使用。完整目錄見 [docs/family.md](docs/family.md)。

## 開發與授權

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依序執行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 與 `check:lockfile`。本專案採用 [Apache-2.0](LICENSE) 授權條款。
