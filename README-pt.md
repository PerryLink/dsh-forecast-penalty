# dsh-forecast-penalty

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC padrão do `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local somente leitura e offline
<!-- /automd:compat -->

## Visão geral

`dsh-forecast-penalty` é um plugin local somente leitura e offline para DeepSeek Harness (DSH) voltado a equipes de gestão contratual e liquidação do mercado de energia. Ele lê registros JSON ou YAML de avaliação de acurácia de previsão e executa 7 regras configuráveis (`FP-001` a `FP-007`) verificando cabeçalhos de sujeito e mercado, valores numéricos, fórmulas de acurácia e penalidade, códigos de moeda (GB/T 12406—2022), unicidade de períodos e placeholders residuais por linha e coluna.

![Captura do cartão de ferramenta dsh-forecast-penalty](docs/assets/dsh-forecast-penalty-tool-card-2026-12-13.png)

## Início rápido

### 1. Instalar o plugin

```bash
dsh plugin --profile <name> add dsh-forecast-penalty
```

### Primeiro prompt após instalar

> Execute esta verificação na amostra incluída e diga quantos problemas foram encontrados e qual é a severidade de cada um.

*(Amostra incluída: `samples/quickstart/input/FP-001-unsafe.json`)*

### 2. Verificação rápida offline

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Saída esperada: `forecast_penalty: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 0`).

![Captura de execução rápida](docs/assets/quickstart.png)

### 3. Invocar em uma sessão DSH

```text
Execute forecast_penalty em samples/quickstart/input/FP-001-unsafe.json.
```

## Capacidades principais

- **7 regras configuráveis (`FP-001`–`FP-007`)**: verifica cabeçalhos de sujeito/mercado, análise numérica de previsões, fórmulas de acurácia (`FP-003`), aritmética de penalidade (`FP-004`), códigos de moeda de 3 letras, unicidade de períodos e placeholders em observações.
- **Motor de fórmulas configurável**: `FP-003` e `FP-004` suportam `divide`, `product`, `sum`, `subtract`, `percent`, `scale` e `tolerance` em YAML para adequar-se às regras regionais sem editar código.
- **Contabilização transparente de omissões**: colunas ausentes aparecem em `skipped[]` com justificativa; regras de fórmula têm teto `info` e regras de princípio têm teto `warn`.
- **Leitura de números formatados**: interpreta separadores de milhar e `%` mantendo os cabeçalhos originais.

## Como funciona

![Fluxograma dsh-forecast-penalty](docs/assets/dsh-forecast-penalty-flow-v5-light.svg)

1. Lê em modo somente leitura o registro JSON/YAML de `file` ou texto `material`.
2. Normaliza cabeçalhos e linhas de período em 12 colunas canônicas.
3. Avalia `FP-001`–`FP-007`, comparando fórmulas conforme as tolerâncias configuradas e separando `issues[]` de `skipped[]`.
4. Retorna o relatório `markdown`, `reportJson` e a contagem `summary`.

## Comandos, ferramentas e interface

O plugin registra 1 ferramenta somente leitura (`R0`) no DeepSeek Harness:

| Ferramenta | Nível de permissão | Finalidade |
| --- | --- | --- |
| `forecast_penalty` | `R0` (somente leitura) | Lê um registro local JSON/YAML de avaliação de previsões e retorna divergências por linha |

Veja detalhes completos em [docs/configuration.md](docs/configuration.md).

## Configuração

Principais opções de configuração:

| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/forecast-penalty.yaml` | Caminho do arquivo YAML de regras relativo à raiz do plugin |
| `disabledRules` | `string[]` | `[]` | IDs de regras a desativar (listadas em `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista de regras permitidas; vazio executa todas |
| `skipNotes` | `string` | `""` | Observação opcional anexada a cada motivo em `skipped` |
| `timeoutMs` | `number` | `120000` | Tempo limite cooperativo em milissegundos |

Mais detalhes em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Somente leitura e offline**: lê apenas os dados fornecidos; nunca modifica originais, grava em disco, acessa a rede ou chama modelos externos.
- **Regras regionais de mercado**: fórmulas de acurácia, limites de isenção e preços unitários variam por jurisdição; o plugin não embute tarifas nem decide responsabilidade ou isenção.
- **Fórmula demonstrativa em `FP-003`**: a expressão padrão `forecast ÷ actual × 100` (tolerância 1,5 ponto percentual) é apenas um placeholder; substitua-a pela fórmula do seu mercado ou desative `FP-003` antes de usar em produção.
- **Base informada pelo usuário em `FP-004`**: verifica `penalty = base × unitPrice` (tolerância `0.01`); o usuário deve calcular `base`.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC padrão do `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1` (ESM puro)
- **Base de referência**: GB/T 12406—2022 (`FP-005`) e princípios regionais de liquidação de energia

## Extensões e uso avançado

- **Adaptar a fórmulas regionais**: copie `rules/forecast-penalty.yaml`, atualize `expression` e `tolerance` em `FP-003` e aponte via `rulesFile`.
- **Períodos com múltiplas faixas**: inclua sufixos de horário em `period` ou desative `FP-006`.
- **Desinstalação**: execute `dsh plugin --profile <name> remove dsh-forecast-penalty`.

## FAQ

**1. Por que `FP-003` apontou diferença se meu cálculo segue a regra regional?**
A fórmula padrão de `FP-003` é apenas um placeholder demonstrativo; substitua-a pela fórmula do seu mercado ou inclua `"FP-003"` em `disabledRules`.

**2. `FP-005` sinaliza rótulos de moeda fora do padrão ISO como "元"?**
Sim. `FP-005` valida códigos maiúsculos de 3 letras (`CNY`, `USD`) conforme GB/T 12406—2022; ajuste `pattern` se necessário.

**3. O que acontece se uma coluna estiver ausente no registro?**
Regras baseadas em coluna (`FP-002`, `FP-005`, `FP-006`, `FP-007`) registram-se em `skipped[]` com justificativa em vez de aprovar silenciosamente.

## Ecossistema e interoperabilidade

Pertence à família de plugins DSH da PerryLink e integra-se com `dsh-power-loss-split` e `dsh-power-ticket-check`. Catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`. Licenciado sob [Apache-2.0](LICENSE).
