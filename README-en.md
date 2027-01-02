# dsh-forecast-penalty

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Offline local read-only plugin
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **5,489** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-forecast-penalty); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-forecast-penalty` is an offline, read-only DeepSeek Harness (DSH) checking plugin for power-market contract management and settlement teams. It reads a JSON or YAML forecast-accuracy assessment ledger (header plus one row per assessment period) and runs 7 data-driven rules (`FP-001` through `FP-007`) checking subject/market headers, numeric forecast values, configurable accuracy and penalty formulas, 3-letter currency codes (GB/T 12406—2022), unique assessment periods, and leftover template placeholders.

![dsh-forecast-penalty tool card screenshot](docs/assets/dsh-forecast-penalty-tool-card-2026-12-13.png)

## Quick Start

### 1. Install the Plugin

```bash
dsh plugin --profile <name> add dsh-forecast-penalty
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/FP-001-unsafe.json`)*


Or install from the Git channel:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-forecast-penalty
```

### 2. Run the Offline Quickstart Check

Build the package and run the bundled fixture (`samples/quickstart/input/FP-001-unsafe.json`):

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Expected summary output: `forecast_penalty: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 0`).

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. Invoke Inside a DSH Session

Ask DeepSeek Harness to run `forecast_penalty` on your assessment ledger:

```text
Run forecast_penalty on samples/quickstart/input/FP-001-unsafe.json.
```

## Core Capabilities

- **7 Configurable Ledger Rules (`FP-001`–`FP-007`)**: Checks subject/market headers, parseable forecast values, configurable accuracy formulas (`FP-003`), penalty arithmetic (`FP-004`), 3-letter uppercase currency codes, unique assessment periods, and placeholder tokens in remarks.
- **Configurable Formula Engine**: `FP-003` and `FP-004` support `divide`, `product`, `sum`, `subtract`, `percent`, optional `scale`, and `tolerance` in YAML so you can match provincial market rules without editing code.
- **Transparent Skip Accounting & Severity Caps**: Column-based rules report missing columns in `skipped[]`; formula rules are capped at `info` and principle-based checks at `warn`.
- **Formatted Numeric Parsing**: Handles thousands separators and percent signs while preserving original column headers and emitting parser `warnings`.

## How It Works

![dsh-forecast-penalty workflow diagram](docs/assets/dsh-forecast-penalty-flow-v5-light.svg)

1. Loads the JSON or YAML ledger from `file` or inline `material` without modifying source files.
2. Normalizes header and period-row fields across 12 canonical columns while retaining original column labels.
3. Evaluates `FP-001`–`FP-007`, checking accuracy and penalty formulas against configured tolerances and separating `issues[]` from `skipped[]`.
4. Returns a structured `markdown` report, `reportJson`, and `summary` counts.

## Commands, Tools & UI

The plugin registers 1 read-only (`R0`) tool in DeepSeek Harness:

| Tool Name | Permission Level | Purpose |
| --- | --- | --- |
| `forecast_penalty` | `R0` (read-only) | Reads a local JSON/YAML forecast-accuracy assessment ledger and returns row-level findings and summary counts |

For full tool parameters, field mappings, and rule formula options, see [docs/configuration.md](docs/configuration.md).

## Configuration

Key plugin configuration options are summarized below:

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/forecast-penalty.yaml` | Path to the YAML rule pack relative to the plugin root |
| `disabledRules` | `string[]` | `[]` | Rule IDs to disable (listed in `skipped`) |
| `onlyRules` | `string[]` | `[]` | Allowlist of rule IDs to run; empty runs all rules |
| `skipNotes` | `string` | `""` | Optional note appended to each `skipped` reason |
| `timeoutMs` | `number` | `120000` | Cooperative timeout budget in milliseconds |

See [docs/configuration.md](docs/configuration.md) for rule-level parameters (`expression`, `tolerance`, `pattern`, `terms`).

## Security Boundaries, Permissions & Known Limitations

- **Read-Only & Offline**: Reads only caller-provided ledger inputs; never modifies originals, writes to disk, accesses the network, or calls external models.
- **Market Rules, Not a National Standard**: Accuracy formulas, exemption thresholds, and unit prices are governed by regional power-market rules and grid agreements; the plugin embeds no unit prices and makes no liability or exemption determinations.
- **Placeholder Default Formula in `FP-003`**: The bundled `forecast ÷ actual × 100` formula (tolerance 1.5 percentage points) is a demonstration placeholder; replace `expression` with your market's formula or disable `FP-003` before production use.
- **Caller-Supplied Assessment Base in `FP-004`**: Checks `penalty = base × unitPrice` (tolerance `0.01`); callers must compute `base` per market rules.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode)
- **Node.js**: `^24.22.3 || >=26.13.1` (pure ESM)
- **Reference Basis**: GB/T 12406—2022 (*Codes for the Representation of Currencies*) for `FP-005`; regional market settlement principles for remaining rules

## Extensions & Advanced Usage

- **Adapt to Regional Formulas**: Copy `rules/forecast-penalty.yaml`, update `expression` and `tolerance` under `FP-003`, and point `rulesFile` to your custom YAML file.
- **Multi-Slot Periods**: Include time-slot suffixes in `period` or disable `FP-006` when one billing period spans multiple rows.
- **Uninstall**: Run `dsh plugin --profile <name> remove dsh-forecast-penalty` or remove the entry from your profile patch.

## FAQ

**1. Why did `FP-003` flag an accuracy difference when my provincial formula matches?**  
The default `FP-003` expression is only a placeholder demonstrating the formula engine; replace it with your regional market's definition or disable `FP-003`.

**2. Does `FP-005` flag non-ISO currency labels like "元"?**  
Yes. `FP-005` validates 3-letter uppercase codes (e.g., `CNY`, `USD`) per GB/T 12406—2022; adjust `pattern` in the rule pack if needed.

**3. What happens if a column is missing from the ledger?**  
Column-scoped rules (`FP-002`, `FP-005`, `FP-006`, `FP-007`) report themselves in `skipped[]` with explanations rather than passing silently.

## Ecosystem & Interoperability

This plugin belongs to the PerryLink DSH plugin family and pairs naturally with `dsh-power-loss-split` and `dsh-power-ticket-check`. Browse the full 99-plugin catalog in [docs/family.md](docs/family.md).

## Development & License

### Local Development & Verification

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executes `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, and `check:lockfile`.

### License

Licensed under the [Apache-2.0](LICENSE) License.

<!-- automd:footer -->
