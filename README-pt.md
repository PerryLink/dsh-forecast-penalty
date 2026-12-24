# dsh-forecast-penalty

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,489** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-forecast-penalty); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-forecast-penalty` é um plugin verificador offline e somente leitura para o DeepSeek Harness (DSH) voltado a equipes de contratos e liquidação do mercado de energia. Ele lê um registro JSON ou YAML de avaliação de precisão de previsão (cabeçalho + uma linha por período) e executa 7 regras orientadas a dados (`FP-001` a `FP-007`) verificando cabeçalhos de sujeito/mercado, valores numéricos, fórmulas configuráveis de precisão e penalidade, códigos de moeda de 3 letras (GB/T 12406—2022), períodos únicos e marcadores de modelo.

![dsh-forecast-penalty tool card screenshot](docs/assets/dsh-forecast-penalty-tool-card-2026-12-13.png)

## Início rápido

### 1. Instalar o plugin

```bash
dsh plugin --profile <name> add dsh-forecast-penalty
```

Ou instale pelo canal Git:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-forecast-penalty
```

### 2. Executar a verificação rápida offline

Compile o pacote e execute o exemplo incluído (`samples/quickstart/input/FP-001-unsafe.json`):

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Saída esperada: `forecast_penalty: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 0`).

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. Invocar dentro de uma sessão DSH

Peça ao DeepSeek Harness para executar `forecast_penalty` no seu registro:

```text
Run forecast_penalty on samples/quickstart/input/FP-001-unsafe.json.
```

## Principais recursos

- **7 regras configuráveis (`FP-001`–`FP-007`)**: Verifica cabeçalhos de sujeito/mercado, valores numéricos de previsão, fórmulas configuráveis de precisão (`FP-003`), aritmética de penalidade (`FP-004`), códigos de moeda de 3 letras maiúsculas, períodos únicos e marcadores de posição.
- **Motor de fórmulas configurável**: `FP-003` e `FP-004` suportam `divide`, `product`, `sum`, `subtract`, `percent`, `scale` e `tolerance` em YAML sem editar código.
- **Registro transparente de ignorados e limites de severidade**: Regras por coluna reportam colunas ausentes em `skipped[]`; fórmulas limitam-se a `info` e princípios a `warn`.
- **Análise numérica formatada**: Suporta separadores de milhar e sinais de porcentagem preservando cabeçalhos originais.

## Como funciona

![dsh-forecast-penalty workflow diagram](docs/assets/dsh-forecast-penalty-flow-v5-light.svg)

1. Carrega o registro JSON ou YAML de `file` ou `material` inline sem modificar arquivos de origem.
2. Normaliza campos de cabeçalho e linha em 12 colunas canônicas mantendo rótulos originais.
3. Avalia `FP-001`–`FP-007`, verificando fórmulas contra tolerâncias e separando `issues[]` de `skipped[]`.
4. Retorna relatório `markdown` estruturado, `reportJson` e contagens `summary`.

## Comandos, ferramentas e interface

O plugin registra 1 ferramenta somente leitura (`R0`) no DeepSeek Harness:

| Ferramenta | Nível de permissão | Finalidade |
| --- | --- | --- |
| `forecast_penalty` | `R0` (somente leitura) | Lê um registro local JSON/YAML de avaliação de previsão e retorna achados por linha e contagens |

Para parâmetros completos, mapeamento de campos e opções de fórmula, consulte [docs/configuration.md](docs/configuration.md).

## Configuração

As principais opções de configuração do plugin estão resumidas abaixo:

| Chave | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/forecast-penalty.yaml` | Caminho para o pacote de regras YAML relativo à raiz do plugin |
| `disabledRules` | `string[]` | `[]` | IDs de regras a desativar (listadas em `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista permitida de IDs de regras; vazia executa todas |
| `skipNotes` | `string` | `""` | Nota opcional anexada a cada motivo em `skipped` |
| `timeoutMs` | `number` | `120000` | Orçamento cooperativo de timeout em milissegundos |

Consulte [docs/configuration.md](docs/configuration.md) para parâmetros por regra (`expression`, `tolerance`, `pattern`, `terms`).

## Limites de segurança, permissões e limitações conhecidas

- **Somente leitura e offline**: Lê apenas entradas fornecidas; nunca modifica originais, grava em disco, acessa a rede ou chama modelos externos.
- **Regras de mercado, não norma nacional**: Fórmulas de precisão, limiares de isenção e preços unitários dependem do mercado regional de energia.
- **Fórmula padrão de exemplo em `FP-003`**: A fórmula integrada `forecast ÷ actual × 100` (tolerância 1.5 pontos) é demonstrativa; substitua antes da produção.
- **Base fornecida pelo chamador em `FP-004`**: Verifica `penalty = base × unitPrice` (tolerância `0.01`).

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25` (ESM puro)
- **Base de referência**: GB/T 12406—2022 para `FP-005`; princípios regionais de liquidação para o restante

## Extensões e uso avançado

- **Adaptar a fórmulas regionais**: Copie `rules/forecast-penalty.yaml`, atualize `expression` e `tolerance` em `FP-003` e aponte `rulesFile`.
- **Períodos multifranja**: Adicione sufixos de horário em `period` ou desative `FP-006`.
- **Desinstalação**: Execute `dsh plugin --profile <name> remove dsh-forecast-penalty`.

## Perguntas frequentes

**1. Por que `FP-003` sinalizou uma diferença se minha fórmula regional coincide?**  
A expressão padrão de `FP-003` é apenas um exemplo demonstrativo; substitua-a pela definição do seu mercado.

**2. O `FP-005` sinaliza rótulos não ISO como "元"?**  
Sim. Valida códigos maiúsculos de 3 letras (ex.: `CNY`, `USD`) conforme GB/T 12406—2022.

**3. O que acontece se faltar uma coluna no registro?**  
Regras por coluna (`FP-002`, `FP-005`, `FP-006`, `FP-007`) aparecem em `skipped[]` com explicações.

## Ecossistema e interoperabilidade

Pertence à família de plugins DSH da PerryLink e combina com `dsh-power-loss-split` e `dsh-power-ticket-check`. Navegue pelos 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

### Desenvolvimento local e verificação

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`.

### Licença

Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
