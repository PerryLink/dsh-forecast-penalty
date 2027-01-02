# dsh-forecast-penalty

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den Standard-PTC-Modus von `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Rein lokales Offline-Plugin (nur lesend)
<!-- /automd:compat -->

## Überblick

`dsh-forecast-penalty` ist ein rein lokales, schreibgeschütztes Offline-Plugin für DeepSeek Harness (DSH) für Vertragsmanagement- und Abrechnungsteams im Strommarkt. Es liest JSON- oder YAML-Register zur Prognosegenauigkeits-Bewertung und prüft anhand von 7 konfigurierbaren Regeln (`FP-001`–`FP-007`) Kopfdaten zu Objekt und Markt, numerische Prognosewerte, Genauigkeits- und Pönaleformeln, 3-stellige Währungscodes (GB/T 12406—2022), eindeutige Bewertungszeiträume sowie Platzhalter zeilen- und spaltengenau.

![dsh-forecast-penalty Tool-Karte](docs/assets/dsh-forecast-penalty-tool-card-2026-12-13.png)

## Schnellstart

### 1. Plugin installieren

```bash
dsh plugin --profile <name> add dsh-forecast-penalty
```

### Erster Beispiel-Prompt

> Führe diese Prüfung mit dem mitgelieferten Beispiel aus und nenne mir die Anzahl der Befunde sowie deren Schweregrade.

*(Mitgeliefertes Beispiel: `samples/quickstart/input/FP-001-unsafe.json`)*

### 2. Offline-Schnellprüfung ausführen

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Erwartete Ausgabe: `forecast_penalty: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 0`).

![Schnellstart-Screenshot](docs/assets/quickstart.png)

### 3. In einer DSH-Sitzung aufrufen

```text
Führe forecast_penalty für samples/quickstart/input/FP-001-unsafe.json aus.
```

## Kernfunktionen

- **7 konfigurierbare Registerregeln (`FP-001`–`FP-007`)**: prüft Objekt-/Marktkopfdaten, Prognosezahlen, konfigurierbare Genauigkeitsformeln (`FP-003`), Pönalearithmetik (`FP-004`), 3-stellige Währungscodes, eindeutige Zeiträume und Platzhalter in Bemerkungen.
- **Konfigurierbare Formel-Engine**: `FP-003` und `FP-004` unterstützen `divide`, `product`, `sum`, `subtract`, `percent`, `scale` und `tolerance` in YAML für regionale Strommarktregeln ohne Codeänderung.
- **Transparentes `skipped[]` & Schweregradgrenzen**: fehlende Spalten werden mit Grund in `skipped[]` ausgewiesen; Formelregeln sind auf `info`, Prinzipienregeln auf `warn` begrenzt.
- **Formatierte Zahlenwerte**: verarbeitet Tausendertrennzeichen und `%`-Werte und behält Originalüberschriften bei.

## Funktionsweise

![dsh-forecast-penalty Prüfablauf](docs/assets/dsh-forecast-penalty-flow-v5-light.svg)

1. Lädt das JSON-/YAML-Register schreibgeschützt aus `file` oder Inline-Text `material`.
2. Normalisiert Kopf- und Periodenzeilen auf 12 kanonische Spalten.
3. Wertet `FP-001`–`FP-007` gegen konfigurierte Toleranzen aus und trennt `issues[]` von `skipped[]`.
4. Gibt `markdown`-Bericht, `reportJson` und `summary`-Zähler zurück.

## Befehle, Tools & Oberfläche

Das Plugin registriert 1 schreibgeschütztes (`R0`) Tool in DeepSeek Harness:

| Tool-Name | Berechtigungsstufe | Zweck |
| --- | --- | --- |
| `forecast_penalty` | `R0` (nur lesend) | Liest ein lokales JSON-/YAML-Prognosebewertungsregister und meldet zeilenweise Abweichungen |

Alle Parameter und Formeloptionen stehen in [docs/configuration.md](docs/configuration.md).

## Konfiguration

Wichtige Konfigurationsoptionen:

| Option | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/forecast-penalty.yaml` | Pfad zur YAML-Regeldatei relativ zum Plugin-Stammverzeichnis |
| `disabledRules` | `string[]` | `[]` | Zu deaktivierende Regel-IDs (werden unter `skipped` aufgeführt) |
| `onlyRules` | `string[]` | `[]` | Positivliste auszuführender Regel-IDs; leer führt alle aus |
| `skipNotes` | `string` | `""` | Optionaler Hinweis für jeden `skipped`-Eintrag |
| `timeoutMs` | `number` | `120000` | Kooperatives Zeitbudget in Millisekunden |

Details siehe [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Nur lesend & offline**: liest ausschließlich übergebene Daten; keine Schreibzugriffe, kein Netzwerk, keine externen Modelle.
- **Regionale Marktregeln**: Genauigkeitsformeln, Freigrenzen und Einheitspreise hängen vom jeweiligen Strommarkt ab; das Plugin enthält keine Preise und trifft keine Haftungs- oder Befreiungsentscheidung.
- **Demo-Platzhalterformel in `FP-003`**: die Standardformel `forecast ÷ actual × 100` (Toleranz 1,5 Prozentpunkte) dient nur als Beispiel; vor dem Produktiveinsatz durch die regionale Formel ersetzen oder `FP-003` deaktivieren.
- **Bemessungsgrundlage in `FP-004`**: prüft `penalty = base × unitPrice` (Toleranz `0.01`); `base` muss vom Nutzer vorgegeben werden.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den Standard-PTC-Modus von `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1` (reines ESM)
- **Referenzbasis**: GB/T 12406—2022 (`FP-005`) sowie regionale Strommarkt-Abrechnungsprinzipien

## Erweiterung & Fortgeschrittenes

- **Regionale Formeln anpassen**: `rules/forecast-penalty.yaml` kopieren, `expression` und `tolerance` unter `FP-003` pflegen und über `rulesFile` einbinden.
- **Mehrzeilige Zeitfenster**: Zeitfenster-Suffixe in `period` verwenden oder `FP-006` deaktivieren.
- **Deinstallation**: `dsh plugin --profile <name> remove dsh-forecast-penalty` ausführen.

## FAQ

**1. Warum meldet `FP-003` eine Abweichung, obwohl meine Berechnung der regionalen Regel entspricht?**
Die Standardformel in `FP-003` ist nur ein Demo-Platzhalter; ersetzen Sie sie durch die Formel Ihres Strommarkts oder deaktivieren Sie `FP-003` per `disabledRules`.

**2. Meldet `FP-005` Nicht-ISO-Währungsangaben wie „元“?**
Ja. `FP-005` prüft 3-stellige Großbuchstabencodes (`CNY`, `USD`) nach GB/T 12406—2022; passen Sie bei Bedarf `pattern` an.

**3. Was passiert, wenn eine Spalte im Register fehlt?**
Spaltenbezogene Regeln (`FP-002`, `FP-005`, `FP-006`, `FP-007`) melden sich begründet in `skipped[]` statt stillschweigend zu bestehen.

## Ökosystem & Interoperabilität

Gehört zur PerryLink-DSH-Plugin-Familie und ergänzt `dsh-power-loss-split` sowie `dsh-power-ticket-check`. Gesamtkatalog siehe [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` führt `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` und `check:lockfile` aus. Lizenziert unter [Apache-2.0](LICENSE).
