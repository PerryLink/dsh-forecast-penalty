# dsh-forecast-penalty

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,489**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-forecast-penalty)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-forecast-penalty` 是一款面向电力市场合同管理与考核结算岗的 DeepSeek Harness（DSH）纯本地只读核查插件。插件读取 JSON 或 YAML 格式的预测准确率考核台账（表头 + 每个考核期一行），依据随包规则库 `rules/forecast-penalty.yaml`（`FP-001`–`FP-007`）逐行核对考核对象与市场类型声明、预测值可解析性、准确率定义式算术、考核费用算术、3 位大写币制代码（GB/T 12406—2022）、考核期唯一性与备注栏占位符残留，输出精确到行与栏的复核差异清单。

![dsh-forecast-penalty 工具卡片截图](docs/assets/dsh-forecast-penalty-tool-card-2026-12-13.png)

## 快速上手

### 1. 安装插件

```bash
dsh plugin --profile <name> add dsh-forecast-penalty
```

### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(自带样例路径：`samples/quickstart/input/FP-001-unsafe.json`，零准备直接可测)*


或从 Git 通道安装最新主干版本：

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-forecast-penalty
```

### 2. 运行离线快速验证

仓库附带最小样例 `samples/quickstart/input/FP-001-unsafe.json`，构建后可通过 DSH 或离线脚本复现 `FP-001` 告警：

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

预期输出摘要为 `forecast_penalty: 1 issue(s) — error 0, warn 1, info 0`（`skipped: 0`）。

![快速上手运行截图](docs/assets/quickstart.png)

### 3. 在 DSH 会话中调用

向 DeepSeek Harness 发送自然语言指令即可触发 `forecast_penalty` 工具：

```text
请用 forecast_penalty 核对 samples/quickstart/input/FP-001-unsafe.json 这份预测准确率考核台账。
```


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **7 条可配置考核台账规则（`FP-001`–`FP-007`）**：覆盖表头考核对象/市场类型声明、预测值数值解析、准确率定义式复算（`FP-003`）、考核费用复算（`FP-004`）、3 位大写币制代码、考核期唯一性与备注栏占位符排查。
- **可定制公式引擎**：`FP-003` 与 `FP-004` 支持通过规则库 `expression` 配置 `divide`、`product`、`sum`、`subtract`、`percent` 与 `scale` 算式及容差（`tolerance`），适配不同省份电力市场规则。
- **透明的 `skipped` 与严重级约束**：按列核对的规则在材料缺列时自报 `skipped`；本地配置公式规则封顶 `info`，原则推导规则封顶 `warn`。
- **兼容千分位与百分号并保留原列名**：自动解析带千分位与 `%` 的数值单元格，报告保留台账原始列名并附解析 `warnings`。

## 工作原理

![dsh-forecast-penalty 核验流程图](docs/assets/dsh-forecast-penalty-flow-v5-light.svg)

1. 通过 `file` 路径或 `material` 内联文本只读加载 JSON/YAML 预测准确率考核台账。
2. 归一化表头与行数据至 12 个规范栏目，保留台账原始列名。
3. 依次运行 `FP-001`–`FP-007`，按配置容差比对准确率与考核费用算式，输出 `issues[]` 与 `skipped[]`。
4. 返回 `markdown` 报告、`reportJson` 与 `summary` 汇总计数。

## 命令、工具与界面

插件向 DeepSeek Harness 注册 1 个只读工具（`R0` 级别）：

| 工具名 | 权限级别 | 主要作用 |
| --- | --- | --- |
| `forecast_penalty` | `R0`（纯只读） | 读取本地 JSON/YAML 预测准确率考核台账并输出逐行差异报告与汇总计数 |

完整的工具参数、12 个规范字段映射及 7 条规则配置请查阅 [docs/configuration.md](docs/configuration.md)。

## 配置

常用插件配置项概览如下：

| 配置项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/forecast-penalty.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 停用的规则 ID 列表（写入 `skipped`） |
| `onlyRules` | `string[]` | `[]` | 仅运行的规则 ID 列表；留空执行全部规则 |
| `skipNotes` | `string` | `""` | 附加在每条 `skipped` 原因后的机构备注 |
| `timeoutMs` | `number` | `120000` | 协作式超时预算（毫秒） |

规则级参数（如 `FP-003` 与 `FP-004` 的 `expression` / `tolerance`、`FP-005` 的 `pattern`）详见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯只读与零外联**：仅读取调用方传入的考核台账，不修改原件、不写盘、不联网、不调用模型。
- **属于各省电力市场规则而非统一国标**：准确率定义、豁免门槛、考核单价与结算口径因省而异，插件不内置任何市场单价，也不判定是否应予考核、豁免或申诉。
- **`FP-003` 出厂公式仅为占位演示**：默认的 `预测值 ÷ 实际值 × 100`（容差 1.5 个百分点）仅演示 formula 机制，正式使用前必须替换为所在市场的真实定义式或停用 `FP-003`。
- **`FP-004` 考核基数由使用方填入**：默认核对 `考核费用 = 考核基数 × 考核单价`（容差 `0.01`），插件不代为推导门槛或分档电量基数。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`（纯 ESM 模块）
- **参考标准**：GB/T 12406—2022《表示货币的代码》（`FP-005`）；其余规则依据电力市场考核办法与并网调度协议原则

## 扩展与进阶

- **替换为本省市场定义式**：复制 `rules/forecast-penalty.yaml`，修改 `FP-003` 的 `expression` 与 `tolerance`，再通过 `rulesFile` 指向新文件即可生效。
- **分时段考核期适配**：同一考核期分时段分档考核产生多行时，可使用带时段后缀的考核期标识或停用 `FP-006`。
- **卸载插件**：运行 `dsh plugin --profile <name> remove dsh-forecast-penalty` 或从 profile patch 移除对应条目。

## FAQ

**1. 为什么 `FP-003` 提示准确率差异，但我按省内规则算是对的？**  
`FP-003` 出厂公式仅是演示占位式，并非任何省份的正式准确率公式；请将其 `expression` 替换为您所在市场的定义式，或通过 `disabledRules` 停用。

**2. 币制栏写「元」会被 `FP-005` 报出吗？**  
会。`FP-005` 默认按 GB/T 12406—2022 核对 3 位大写字母代码（如 `CNY`、`USD`），需要放宽时可修改规则库中的 `pattern`。

**3. 缺少某列时规则会静默通过吗？**  
不会。按列核对的规则（`FP-002`、`FP-005`、`FP-006`、`FP-007`）缺列时均会写入 `skipped` 并说明原因。

## 生态与互操作

本插件隶属于 PerryLink DSH 插件家族，可与 `dsh-power-loss-split`、`dsh-power-ticket-check` 等电力与结算核查插件协同使用。完整 99 插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

### 本地开发与验证

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 会依次执行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 与 `check:lockfile`。

### 许可证

本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
