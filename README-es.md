# dsh-forecast-penalty

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local de solo lectura y sin conexión
<!-- /automd:compat -->

## Descripción general

`dsh-forecast-penalty` es un plugin local de solo lectura y sin conexión para DeepSeek Harness (DSH) orientado a equipos de gestión contractual y liquidación de mercados eléctricos. Lee registros JSON o YAML de evaluación de precisión de pronóstico y ejecuta 7 reglas configurables (`FP-001` a `FP-007`) verificando encabezados de sujeto y mercado, valores numéricos, fórmulas de precisión y penalización, códigos de moneda (GB/T 12406—2022), unicidad de periodos y marcadores residuales por fila y columna.

![Captura de tarjeta de herramienta dsh-forecast-penalty](docs/assets/dsh-forecast-penalty-tool-card-2026-12-13.png)

## Inicio rápido

### 1. Instalar el plugin

```bash
dsh plugin --profile <name> add dsh-forecast-penalty
```

### Primer prompt recomendado

> Ejecuta esta verificación con la muestra incluida e indícame cuántos hallazgos aparecen y su nivel de severidad.

*(Muestra incluida: `samples/quickstart/input/FP-001-unsafe.json`)*

### 2. Verificación rápida sin conexión

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Salida esperada: `forecast_penalty: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 0`).

![Captura de ejecución rápida](docs/assets/quickstart.png)

### 3. Invocar en una sesión DSH

```text
Ejecuta forecast_penalty sobre samples/quickstart/input/FP-001-unsafe.json.
```

## Capacidades principales

- **7 reglas configurables (`FP-001`–`FP-007`)**: verifica encabezados de sujeto/mercado, parseo numérico de pronósticos, fórmulas de precisión (`FP-003`), aritmética de penalización (`FP-004`), códigos de moneda de 3 letras, unicidad de periodos y marcadores en observaciones.
- **Motor de fórmulas configurable**: `FP-003` y `FP-004` admiten `divide`, `product`, `sum`, `subtract`, `percent`, `scale` y `tolerance` en YAML para adaptarse a reglas regionales sin tocar código.
- **Contabilidad transparente de omisiones y topes**: las reglas con columnas ausentes se reportan en `skipped[]`; las reglas de fórmula se limitan a `info` y las de principio a `warn`.
- **Lectura de números con formato**: analiza separadores de miles y signos `%` conservando los encabezados originales.

## Cómo funciona

![Diagrama de flujo dsh-forecast-penalty](docs/assets/dsh-forecast-penalty-flow-v5-light.svg)

1. Carga en modo solo lectura el registro JSON/YAML desde `file` o texto `material`.
2. Normaliza encabezados y filas de periodo en 12 columnas canónicas.
3. Evalúa `FP-001`–`FP-007` comparando fórmulas con tolerancias configuradas y separando `issues[]` de `skipped[]`.
4. Devuelve el informe `markdown`, `reportJson` y el resumen `summary`.

## Comandos, herramientas e interfaz

El plugin registra 1 herramienta de solo lectura (`R0`) en DeepSeek Harness:

| Herramienta | Nivel de permiso | Propósito |
| --- | --- | --- |
| `forecast_penalty` | `R0` (solo lectura) | Lee un registro local JSON/YAML de evaluación de pronósticos y devuelve hallazgos fila por fila |

Consulta detalles completos en [docs/configuration.md](docs/configuration.md).

## Configuración

Opciones principales del plugin:

| Opción | Tipo | Valor predeterminado | Descripción |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/forecast-penalty.yaml` | Ruta del archivo YAML de reglas relativa a la raíz del plugin |
| `disabledRules` | `string[]` | `[]` | IDs de reglas a desactivar (registradas en `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista blanca de reglas a ejecutar; vacío ejecuta todas |
| `skipNotes` | `string` | `""` | Nota opcional añadida a cada motivo en `skipped` |
| `timeoutMs` | `number` | `120000` | Tiempo máximo cooperativo en milisegundos |

Más detalles en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo lectura y sin conexión**: únicamente lee el registro proporcionado; no modifica originales, no escribe en disco, no accede a la red ni invoca modelos externos.
- **Reglas regionales de mercado**: fórmulas de precisión, umbrales de exención y precios unitarios varían por jurisdicción; el plugin no integra tarifas ni decide procedencia de penalizaciones o exenciones.
- **Fórmula de demostración en `FP-003`**: la expresión predeterminada `forecast ÷ actual × 100` (tolerancia 1,5 puntos porcentuales) es solo un marcador de ejemplo; sustitúyela por la fórmula de tu mercado o desactiva `FP-003` antes de usarla en producción.
- **Base de cálculo suministrada en `FP-004`**: comprueba `penalty = base × unitPrice` (tolerancia `0.01`); el usuario debe calcular `base`.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1` (ESM puro)
- **Referencia**: GB/T 12406—2022 (`FP-005`) y principios regionales de liquidación eléctrica

## Extensiones y uso avanzado

- **Adaptar a fórmulas regionales**: copia `rules/forecast-penalty.yaml`, actualiza `expression` y `tolerance` en `FP-003` y configúralo mediante `rulesFile`.
- **Periodos multifranja**: agrega sufijos de franja horaria a `period` o desactiva `FP-006`.
- **Desinstalación**: ejecuta `dsh plugin --profile <name> remove dsh-forecast-penalty`.

## FAQ

**1. ¿Por qué `FP-003` marca una diferencia si mi cálculo coincide con la regla provincial?**
La fórmula predeterminada de `FP-003` es solo un ejemplo demostrativo; reemplázala por la fórmula oficial de tu mercado o añádela a `disabledRules`.

**2. ¿Marca `FP-005` etiquetas de moneda no ISO como "元"?**
Sí. `FP-005` valida códigos en mayúsculas de 3 letras (`CNY`, `USD`) según GB/T 12406—2022; ajusta `pattern` si lo necesitas.

**3. ¿Qué ocurre si falta una columna en el registro?**
Las reglas por columna (`FP-002`, `FP-005`, `FP-006`, `FP-007`) se reportan en `skipped[]` con explicación en lugar de pasar silenciosamente.

## Ecosistema e interoperabilidad

Pertenece a la familia de plugins DSH de PerryLink y se integra con `dsh-power-loss-split` y `dsh-power-ticket-check`. Catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`. Bajo licencia [Apache-2.0](LICENSE).
