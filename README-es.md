# dsh-forecast-penalty

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Complemento local de solo lectura sin conexión
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,489** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-forecast-penalty); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-forecast-penalty` es un complemento verificador de solo lectura y sin conexión para DeepSeek Harness (DSH) dirigido a equipos de gestión contractual y liquidación del mercado eléctrico. Lee un registro JSON o YAML de evaluación de precisión de pronósticos (encabezado + una fila por período) y ejecuta 7 reglas basadas en datos (`FP-001` a `FP-007`) que verifican encabezados de sujeto/mercado, valores numéricos de pronóstico, fórmulas configurables de precisión y penalización, códigos de moneda de 3 letras (GB/T 12406—2022), períodos únicos y marcadores de plantilla.

![dsh-forecast-penalty tool card screenshot](docs/assets/dsh-forecast-penalty-tool-card-2026-12-13.png)

## Inicio rápido

### 1. Instalar el complemento

```bash
dsh plugin --profile <name> add dsh-forecast-penalty
```

O instálelo desde el canal Git:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-forecast-penalty
```

### 2. Ejecutar la verificación rápida sin conexión

Compile el paquete y ejecute el ejemplo incluido (`samples/quickstart/input/FP-001-unsafe.json`):

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Salida esperada: `forecast_penalty: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 0`).

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. Invocar dentro de una sesión DSH

Pida a DeepSeek Harness que ejecute `forecast_penalty` en su registro:

```text
Run forecast_penalty on samples/quickstart/input/FP-001-unsafe.json.
```

## Capacidades principales

- **7 reglas configurables (`FP-001`–`FP-007`)**: Verifica encabezados de sujeto/mercado, valores de pronóstico analizables, fórmulas de precisión configurables (`FP-003`), aritmética de penalización (`FP-004`), códigos de moneda de 3 letras en mayúsculas, períodos únicos y marcadores de posición.
- **Motor de fórmulas configurable**: `FP-003` y `FP-004` admiten `divide`, `product`, `sum`, `subtract`, `percent`, `scale` y `tolerance` en YAML para adaptarse a reglas provinciales sin cambiar código.
- **Contabilidad transparente de omitidos y límites de severidad**: Las reglas por columna informan columnas faltantes en `skipped[]`; las fórmulas se limitan a `info` y los principios a `warn`.
- **Análisis numérico con formato**: Admite separadores de miles y símbolos de porcentaje conservando encabezados originales.

## Cómo funciona

![dsh-forecast-penalty workflow diagram](docs/assets/dsh-forecast-penalty-flow-v5-light.svg)

1. Carga el registro JSON o YAML desde `file` o `material` en línea sin modificar los archivos de origen.
2. Normaliza campos de encabezado y fila en 12 columnas canónicas manteniendo etiquetas originales.
3. Evalúa `FP-001`–`FP-007`, comparando fórmulas frente a tolerancias y separando `issues[]` de `skipped[]`.
4. Devuelve un informe `markdown` estructurado, `reportJson` y recuentos `summary`.

## Comandos, herramientas e interfaz

El complemento registra 1 herramienta de solo lectura (`R0`) en DeepSeek Harness:

| Herramienta | Nivel de permiso | Propósito |
| --- | --- | --- |
| `forecast_penalty` | `R0` (solo lectura) | Lee un registro local JSON/YAML de evaluación de pronósticos y devuelve hallazgos por fila y recuentos |

Para parámetros completos, mapeo de campos y opciones de fórmula, consulte [docs/configuration.md](docs/configuration.md).

## Configuración

Las principales opciones de configuración del complemento se resumen a continuación:

| Clave | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/forecast-penalty.yaml` | Ruta al paquete de reglas YAML relativa a la raíz del complemento |
| `disabledRules` | `string[]` | `[]` | IDs de reglas a desactivar (incluidas en `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista permitida de IDs de reglas; vacía ejecuta todas |
| `skipNotes` | `string` | `""` | Nota opcional añadida a cada motivo en `skipped` |
| `timeoutMs` | `number` | `120000` | Presupuesto de tiempo de espera cooperativo en milisegundos |

Consulte [docs/configuration.md](docs/configuration.md) para parámetros por regla (`expression`, `tolerance`, `pattern`, `terms`).

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo lectura y sin conexión**: Solo lee entradas proporcionadas; nunca modifica originales, escribe en disco, accede a la red ni llama a modelos externos.
- **Reglas de mercado, no norma nacional**: Las fórmulas de precisión, umbrales de exención y precios unitarios dependen del mercado eléctrico regional.
- **Fórmula de ejemplo en `FP-003`**: La fórmula integrada `forecast ÷ actual × 100` (tolerancia 1.5 puntos) es demostrativa; reemplácela antes de producción.
- **Base de evaluación en `FP-004`**: Verifica `penalty = base × unitPrice` (tolerancia `0.01`); el invocador debe calcular `base`.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25` (ESM puro)
- **Base de referencia**: GB/T 12406—2022 para `FP-005`; principios de liquidación del mercado regional para el resto

## Extensiones y uso avanzado

- **Adaptar a fórmulas regionales**: Copie `rules/forecast-penalty.yaml`, actualice `expression` y `tolerance` en `FP-003` y apunte `rulesFile`.
- **Períodos multiranura**: Añada sufijos de franja horaria en `period` o desactive `FP-006`.
- **Desinstalación**: Ejecute `dsh plugin --profile <name> remove dsh-forecast-penalty`.

## Preguntas frecuentes

**1. ¿Por qué `FP-003` marcó una diferencia cuando mi fórmula provincial coincide?**  
La expresión predeterminada de `FP-003` es solo un marcador de posición demostrativo; reemplácela con la definición de su mercado.

**2. ¿`FP-005` señala etiquetas de moneda no ISO como "元"?**  
Sí. Valida códigos en mayúsculas de 3 letras (ej.: `CNY`, `USD`) según GB/T 12406—2022.

**3. ¿Qué ocurre si falta una columna en el registro?**  
Las reglas por columna (`FP-002`, `FP-005`, `FP-006`, `FP-007`) se registran en `skipped[]` con explicaciones.

## Ecosistema e interoperabilidad

Pertenece a la familia de complementos DSH de PerryLink y se combina con `dsh-power-loss-split` y `dsh-power-ticket-check`. Explore los 99 complementos en [docs/family.md](docs/family.md).

## Desarrollo y licencia

### Desarrollo local y verificación

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`.

### Licencia

Bajo licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
