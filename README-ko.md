# dsh-forecast-penalty

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원) · Node `^24.22.3 || >=26.13.1` · 완전 오프라인 로컬 읽기 전용 플러그인
<!-- /automd:compat -->

## 소개

`dsh-forecast-penalty`는 전력시장 계약 관리 및 예측 정확도 평가 정산 실무자를 위한 DeepSeek Harness(DSH) 완전 로컬 읽기 전용 점검 플러그인입니다. JSON 또는 YAML 형식의 예측 정확도 평가 대장을 읽어 `rules/forecast-penalty.yaml`(`FP-001`–`FP-007`)에 따라 평가 대상 및 시장 유형 헤더, 예측값 파싱 가능성, 설정 가능한 정확도·위약금 산식, 3자리 통화 코드(GB/T 12406—2022), 평가 기간 고유성, 비고란 플레이스홀더를 행·열 단위로 검증합니다.

![dsh-forecast-penalty 도구 카드](docs/assets/dsh-forecast-penalty-tool-card-2026-12-13.png)

## 빠른 시작

### 1. 플러그인 설치

```bash
dsh plugin --profile <name> add dsh-forecast-penalty
```

### 설치 후 첫 질문 예시

> 내장 샘플로 이 검사를 한 번 실행해 보고, 몇 건의 문제가 어떤 수준으로 나왔는지 알려줘.

*(내장 샘플: `samples/quickstart/input/FP-001-unsafe.json`)*

### 2. 오프라인 빠른 검증

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

예상 출력: `forecast_penalty: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 0`).

![빠른 시작 실행 화면](docs/assets/quickstart.png)

### 3. DSH 세션에서 호출

```text
samples/quickstart/input/FP-001-unsafe.json 대장을 forecast_penalty로 점검해 줘.
```

## 핵심 기능

- **7개 구성 가능한 평가 대장 규칙(`FP-001`–`FP-007`)**: 평가 대상/시장 유형 헤더, 예측값 수치 파싱, 정확도 정의식 재계산(`FP-003`), 평가 비용 재계산(`FP-004`), 3자리 대문자 통화 코드, 평가 기간 중복, 비고 플레이스홀더를 점검합니다.
- **사용자 정의 수식 엔진**: `FP-003`과 `FP-004`는 YAML `expression`으로 `divide`, `product`, `sum`, `subtract`, `percent`, `scale` 및 `tolerance`를 설정해 지역별 전력시장 규칙에 맞출 수 있습니다.
- **투명한 `skipped[]` 및 심각도 제한**: 열 누락 시 사유와 함께 `skipped[]`에 기록되며, 로컬 수식 규칙은 `info` 상한, 원칙 규칙은 `warn` 상한으로 제한됩니다.
- **천 단위 구분기호 및 `%` 지원**: 서식이 포함된 숫자를 자동 파싱하고 원본 열 이름을 유지합니다.

## 동작 원리

![dsh-forecast-penalty 검증 흐름도](docs/assets/dsh-forecast-penalty-flow-v5-light.svg)

1. `file` 경로 또는 `material` 인라인 텍스트에서 JSON/YAML 평가 대장을 읽기 전용으로 불러옵니다.
2. 헤더와 기간 행을 12개 표준 열로 정규화하고 원본 열 이름을 유지합니다.
3. `FP-001`–`FP-007`을 순차 실행해 허용 오차 기준으로 정확도와 평가 비용 수식을 대조하고 `issues[]`와 `skipped[]`를 분리합니다.
4. `markdown` 보고서, `reportJson`, `summary` 집계를 반환합니다.

## 명령어, 도구 및 UI

DeepSeek Harness에 읽기 전용 도구(`R0`) 1개를 등록합니다:

| 도구 이름 | 권한 수준 | 주요 역할 |
| --- | --- | --- |
| `forecast_penalty` | `R0`(읽기 전용) | 로컬 JSON/YAML 예측 정확도 평가 대장을 읽고 행별 차이 보고서와 집계 반환 |

상세 매개변수와 규칙 정의는 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 구성

주요 플러그인 구성 옵션:

| 옵션 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/forecast-penalty.yaml` | 규칙 파일 경로(플러그인 루트 기준) |
| `disabledRules` | `string[]` | `[]` | 비활성화할 규칙 ID 목록(`skipped` 기록) |
| `onlyRules` | `string[]` | `[]` | 실행할 규칙 ID 허용 목록(비우면 전체 실행) |
| `skipNotes` | `string` | `""` | 각 `skipped` 사유에 덧붙일 메모 |
| `timeoutMs` | `number` | `120000` | 협력적 타임아웃 예산(밀리초) |

세부 규칙 옵션은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **읽기 전용·오프라인**: 호출자가 제공한 대장만 읽으며 원본 수정, 디스크 쓰기, 네트워크 통신, 외부 모델 호출을 수행하지 않습니다.
- **지역별 전력시장 규칙 의존**: 정확도 정의, 면제 기준, 단가는 지역마다 다르며 플러그인은 단가를 내장하지 않고 부과·면제·이의신청 여부를 판정하지 않습니다.
- **`FP-003` 기본 수식은 데모 플레이스홀더**: 기본 `forecast ÷ actual × 100`(오차 1.5%p)은 시연용이므로 실무 적용 전 해당 시장의 실제 정의식으로 교체하거나 `FP-003`을 비활성화하세요.
- **`FP-004` 평가 기준값은 사용자 입력**: `penalty = base × unitPrice`(오차 `0.01`)만 검증하며 `base`를 자동 산출하지 않습니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원)
- **Node.js**: `^24.22.3 || >=26.13.1` (순수 ESM)
- **참고 기준**: GB/T 12406—2022(`FP-005`) 및 지역 전력시장 정산 원칙

## 확장 및 고급 사용법

- **지역 시장 수식 적용**: `rules/forecast-penalty.yaml`을 복사해 `FP-003`의 `expression`과 `tolerance`를 수정한 뒤 `rulesFile`로 지정하세요.
- **시간대 분할 기간 대응**: 동일 평가 기간이 여러 행으로 나뉘는 경우 기간 식별자에 시간대 접미사를 붙이거나 `FP-006`을 비활성화하세요.
- **제거**: `dsh plugin --profile <name> remove dsh-forecast-penalty`를 실행하세요.

## FAQ

**1. 지역 규칙대로 계산했는데 `FP-003`이 차이를 보고하는 이유는 무엇인가요?**
기본 `FP-003` 수식은 수식 엔진 시연용 플레이스홀더입니다. 해당 전력시장의 실제 수식으로 교체하거나 `disabledRules`로 비활성화하세요.

**2. 통화란에 "元"을 적으면 `FP-005`가 경고를 띄우나요?**
네. `FP-005`는 GB/T 12406—2022 기준 3자리 대문자 코드(`CNY`, `USD` 등)를 검증하며 필요 시 `pattern`을 수정할 수 있습니다.

**3. 열이 누락되면 규칙이 조용히 통과되나요?**
아니요. 열 단위 규칙(`FP-002`, `FP-005`, `FP-006`, `FP-007`)은 사유와 함께 `skipped[]`에 기록됩니다.

## 생태계 및 상호 운용성

PerryLink DSH 플러그인 제품군에 속하며 `dsh-power-loss-split`, `dsh-power-ticket-check`와 함께 활용할 수 있습니다. 전체 목록은 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check`는 `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, `check:lockfile`을 순차 실행합니다. 라이선스는 [Apache-2.0](LICENSE)입니다.
