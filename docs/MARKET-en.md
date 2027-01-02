# Forecast Penalty Check (`dsh-forecast-penalty`)

## At a Glance

An offline, read-only DeepSeek Harness plugin for power-market contract management and settlement teams. It runs 7 configurable rules (`FP-001`–`FP-007`) against JSON or YAML forecast-accuracy assessment ledgers and pinpoints header omissions, accuracy/penalty arithmetic discrepancies, currency code issues, duplicate periods, and leftover placeholders by row and column.

## What It Solves

- **Configurable accuracy and penalty arithmetic**: Supports YAML `expression` definitions (`divide`, `product`, `sum`, `subtract`, `percent`, `scale`) and `tolerance` settings for `FP-003` and `FP-004` to match regional market rules without code changes.
- **Header and format completeness**: Checks subject/market headers (`FP-001`), numeric forecast values (`FP-002`), 3-letter currency codes per GB/T 12406—2022 (`FP-005`), unique assessment periods (`FP-006`), and template placeholders in remarks (`FP-007`).
- **Formatted number parsing and explicit skips**: Parses thousands separators and `%` values while retaining original column headers; missing columns or disabled rules are listed in `skipped[]` with reasons.

## Key Highlights

- **Read-only and offline**: Registers a single `R0` tool (`forecast_penalty`) with `network: false`; never writes to disk or calls external models.
- **Customizable rule pack**: Configure `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, and `timeoutMs` cleanly.
- **Bundled offline quickstart**: Ships with `samples/quickstart/input/FP-001-unsafe.json` and `node samples/quickstart/run.mjs` for immediate verification.

## Scope & Boundaries

- Accuracy formulas, exemption thresholds, and unit prices vary by regional power market; the plugin embeds no unit prices and makes no liability, exemption, or appeal determinations.
- The bundled `FP-003` formula (`forecast ÷ actual × 100`, tolerance 1.5 percentage points) is a placeholder demonstration only and must be replaced with your market's formula or disabled before production use; `FP-004` expects caller-supplied `base`.
