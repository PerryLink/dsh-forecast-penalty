# dsh-forecast-penalty

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応済み） · Node `^24.22.3 || >=26.13.1` · 完全オフライン・ローカル読み取り専用プラグイン
<!-- /automd:compat -->

## 概要

`dsh-forecast-penalty` は、電力市場契約管理および予測精度評価精算担当者向けの DeepSeek Harness（DSH）完全ローカル読み取り専用チェックプラグインです。JSON または YAML 形式の予測精度評価台帳を読み込み、同梱ルールセット `rules/forecast-penalty.yaml`（`FP-001`–`FP-007`）に基づき対象・市場区分ヘッダー、予測値の数値妥当性、設定可能な精度算式・ペナルティ算式、3 文字通貨コード（GB/T 12406—2022）、評価期間の一意性、備考欄のテンプレート残存を行・列単位で検証します。

![dsh-forecast-penalty ツールカード](docs/assets/dsh-forecast-penalty-tool-card-2026-12-13.png)

## クイックスタート

### 1. プラグインのインストール

```bash
dsh plugin --profile <name> add dsh-forecast-penalty
```

### インストール後まず試すプロンプト

> 同梱サンプルでチェックを 1 回実行し、検出された件数と重要度を教えてください。

*(同梱サンプル：`samples/quickstart/input/FP-001-unsafe.json`)*

### 2. オフライン動作確認

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

期待出力：`forecast_penalty: 1 issue(s) — error 0, warn 1, info 0`（`skipped: 0`）。

![クイックスタート実行画面](docs/assets/quickstart.png)

### 3. DSH セッションでの呼び出し

```text
samples/quickstart/input/FP-001-unsafe.json に対して forecast_penalty を実行してください。
```

## 主な機能

- **7 つの設定可能な評価台帳ルール（`FP-001`–`FP-007`）**：対象/市場区分ヘッダー、予測値の数値解析、精度定義式の再計算（`FP-003`）、ペナルティ金額の再計算（`FP-004`）、3 文字大文字通貨コード、評価期間重複、備考プレースホルダーを検証します。
- **カスタマイズ可能な数式エンジン**：`FP-003` と `FP-004` は YAML の `expression` で `divide` / `product` / `sum` / `subtract` / `percent` / `scale` と `tolerance` を設定でき、地域ごとの電力市場ルールに合わせられます。
- **透明な `skipped` と重要度上限**：列不足時は理由付きで `skipped[]` に記録され、ローカル数式ルールは `info` 上限、原則ルールは `warn` 上限に制約されます。
- **桁区切り・％表記対応**：カンマや `%` を含む数値を自動解析し、元の列名を保持して `warnings` とともに報告します。

## 動作の仕組み

![dsh-forecast-penalty 検証フロー](docs/assets/dsh-forecast-penalty-flow-v5-light.svg)

1. `file` パスまたは `material` テキストから JSON/YAML 評価台帳を読み取り専用でロードします。
2. 表頭と各期間行を 12 の標準列へ正規化し、元の列名を保持します。
3. `FP-001`–`FP-007` を順次評価し、設定許容誤差で精度とペナルティ算式を比較して `issues[]` と `skipped[]` を生成します。
4. `markdown` レポート、`reportJson`、`summary` 集計を返します。

## コマンド・ツール・UI

DeepSeek Harness に読み取り専用ツール（`R0`）を 1 つ登録します：

| ツール名 | 権限レベル | 主な役割 |
| --- | --- | --- |
| `forecast_penalty` | `R0`（読み取り専用） | ローカル JSON/YAML 予測精度評価台帳を読み取り、行別差異レポートと集計を返す |

詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

主なプラグイン設定項目：

| 設定項目 | 型 | デフォルト値 | 説明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/forecast-penalty.yaml` | ルールファイルの相対パス |
| `disabledRules` | `string[]` | `[]` | 無効化するルール ID（`skipped` に記録） |
| `onlyRules` | `string[]` | `[]` | 実行対象ルール ID の限定リスト（空で全件実行） |
| `skipNotes` | `string` | `""` | 各 `skipped` 理由に付与するメモ |
| `timeoutMs` | `number` | `120000` | 協調タイムアウト予算（ミリ秒） |

ルール別オプションは [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **完全読み取り専用・オフライン**：指定された台帳のみを読み取り、ファイル変更・ディスク書き込み・ネットワーク通信・外部モデル呼び出しは一切行いません。
- **地域ごとの電力市場ルールに依存**：精度定義・免除閾値・単価は地域ごとに異なり、本プラグインは市場単価を内蔵せず、課金可否や免除・異議申立ての判断は行いません。
- **`FP-003` の初期算式はデモ用プレースホルダー**：デフォルトの `forecast ÷ actual × 100`（許容誤差 1.5 ポイント）は動作確認用です。本番利用前に市場の正式定義式へ置き換えるか `FP-003` を無効化してください。
- **`FP-004` の評価基数は利用者入力**：`penalty = base × unitPrice`（許容誤差 `0.01`）を検証しますが、`base` の導出は行いません。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応済み）
- **Node.js**：`^24.22.3 || >=26.13.1`（純 ESM）
- **参照基準**：GB/T 12406—2022（`FP-005`）および地域電力市場精算原則

## 拡張と応用

- **地域ルール式への差し替え**：`rules/forecast-penalty.yaml` を複製して `FP-003` の `expression` と `tolerance` を更新し、`rulesFile` で指定します。
- **時間帯分割期間への対応**：同一期間が複数行に分かれる場合は期間 ID に時間帯サフィックスを付けるか `FP-006` を無効化してください。
- **アンインストール**：`dsh plugin --profile <name> remove dsh-forecast-penalty` を実行します。

## FAQ

**1. 地域ルールでは正しいのに `FP-003` が差異を報告するのはなぜですか？**
初期設定の `FP-003` 算式はデモ用プレースホルダーです。お住まいの電力市場の正式算式へ変更するか `disabledRules` で無効化してください。

**2. 通貨欄に「元」と書くと `FP-005` に掛かりますか？**
はい。`FP-005` は GB/T 12406—2022 の 3 文字大文字コード（`CNY`、`USD` など）を検証します。緩和したい場合は `pattern` を変更してください。

**3. 列が欠けている場合、ルールは暗黙に合格しますか？**
いいえ。列単位のルール（`FP-002`、`FP-005`、`FP-006`、`FP-007`）は理由付きで `skipped[]` に記録されます。

## エコシステムと相互運用

PerryLink DSH プラグインファミリーの一員で、`dsh-power-loss-split` や `dsh-power-ticket-check` と連携できます。全カタログは [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` は `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained`、`check:lockfile` を順に実行します。ライセンスは [Apache-2.0](LICENSE) です。
