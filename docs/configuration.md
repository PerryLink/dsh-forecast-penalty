# dsh-forecast-penalty 配置与规则参考

本文档列出 `dsh-forecast-penalty` 的插件配置项、工具输入参数、台账字段及 7 条内置规则（`FP-001`–`FP-007`）。

## 插件配置（`src/config.ts`）

| 配置项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/forecast-penalty.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 停用的规则 ID 列表（写入 `skipped`） |
| `onlyRules` | `string[]` | `[]` | 仅运行的规则 ID 列表；留空表示执行全部规则 |
| `skipNotes` | `string` | `""` | 附加在每条 `skipped` 原因后的机构备注 |
| `timeoutMs` | `number` | `120000` | 协作式超时预算（毫秒） |

### Profile Patch 覆盖示例

```yaml
- insert:
    - id: dsh-forecast-penalty
      name: dsh-forecast-penalty
      config:
        disabledRules: [FP-005]
        timeoutMs: 180000
```

## 工具参数（`forecast_penalty`）

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `file` | `string` | 本地 JSON 或 YAML 预测准确率考核台账路径（与 `material` 二选一） |
| `material` | `string` | 内联 JSON 或 YAML 台账文本（与 `file` 二选一） |
| `only` | `string[]` | 单次调用临时限定运行的规则 ID 列表 |

## 规范字段

- **表头字段**：`subject`（考核对象）、`market`（市场类型）
- **行字段**：`period`（考核期）、`forecastValue`（预测值）、`actualValue`（实际值）、`accuracy`（准确率）、`threshold`（考核门槛）、`base`（考核基数）、`unitPrice`（考核单价）、`penalty`（考核费用）、`currency`（币制）、`note`（备注）

## 规则一览（`rules/forecast-penalty.yaml`）

| 规则 ID | 核对内容 | 级别 | 依据类型 | 可调规则参数 |
| --- | --- | --- | --- | --- |
| `FP-001` | 台账写明考核对象 `subject` 与市场类型 `market` | `warn` | `derived-from-principle` | — |
| `FP-002` | 预测值 `forecastValue` 可解析为数值 | `warn` | `derived-from-principle` | — |
| `FP-003` | 准确率符合机构配置定义式（出厂为演示占位式 `预测值 ÷ 实际值 × 100`，使用前须替换为所在市场定义式） | `info` | `institutional-configuration` | `expression`（支持 `divide`/`product`/`sum`/`subtract`/`percent` 与 `scale`）、`tolerance`（默认 `1.5` 个百分点） |
| `FP-004` | 考核费用等于 `考核基数 × 考核单价`（考核基数由使用方按市场规则填入） | `info` | `institutional-configuration` | `expression`、`tolerance`（默认 `0.01`） |
| `FP-005` | 币制符合 3 位大写字母代码格式（GB/T 12406—2022） | `warn` | `derived-from-principle` | `pattern`（默认 `^[A-Z]{3}$`） |
| `FP-006` | 考核期在台账内唯一（忽略空白） | `warn` | `derived-from-principle` | — |
| `FP-007` | 备注栏无未替换的模板占位符 | `warn` | `derived-from-principle` | `terms` |
