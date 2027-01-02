# dsh-forecast-penalty

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local en lecture seule et hors ligne
<!-- /automd:compat -->

## Présentation

`dsh-forecast-penalty` est un plugin DeepSeek Harness (DSH) local, hors ligne et en lecture seule destiné aux équipes de gestion de contrats et de règlement sur les marchés de l'électricité. Il lit un registre JSON ou YAML d'évaluation de précision des prévisions et exécute 7 règles configurables (`FP-001` à `FP-007`) vérifiant les en-têtes sujet/marché, les valeurs numériques, les formules de précision et de pénalité, les codes devise (GB/T 12406—2022), l'unicité des périodes et les placeholders résiduels ligne par ligne.

![Carte d'outil dsh-forecast-penalty](docs/assets/dsh-forecast-penalty-tool-card-2026-12-13.png)

## Démarrage rapide

### 1. Installer le plugin

```bash
dsh plugin --profile <name> add dsh-forecast-penalty
```

### Première requête à essayer

> Exécute cette vérification sur l'échantillon inclus et indique-moi combien d'écarts sont détectés ainsi que leur gravité.

*(Échantillon inclus : `samples/quickstart/input/FP-001-unsafe.json`)*

### 2. Vérification rapide hors ligne

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Sortie attendue : `forecast_penalty: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 0`).

![Capture d'exécution rapide](docs/assets/quickstart.png)

### 3. Appeler dans une session DSH

```text
Lance forecast_penalty sur samples/quickstart/input/FP-001-unsafe.json.
```

## Fonctionnalités clés

- **7 règles configurables (`FP-001`–`FP-007`)** : en-têtes sujet/marché, analyse numérique des prévisions, formules de précision (`FP-003`), arithmétique des pénalités (`FP-004`), codes devise à 3 lettres, unicité des périodes et placeholders en remarques.
- **Moteur de formules configurable** : `FP-003` et `FP-004` prennent en charge `divide`, `product`, `sum`, `subtract`, `percent`, `scale` et `tolerance` en YAML pour refléter les règles régionales sans modifier le code.
- **Transparence des règles ignorées et plafonds** : les colonnes absentes figurent dans `skipped[]` avec motif ; les règles de formule sont plafonnées à `info` et les règles de principe à `warn`.
- **Lecture des nombres formatés** : gère séparateurs de milliers et signes `%` tout en conservant les en-têtes d'origine.

## Fonctionnement

![Diagramme de flux dsh-forecast-penalty](docs/assets/dsh-forecast-penalty-flow-v5-light.svg)

1. Charge en lecture seule le registre JSON/YAML depuis `file` ou le texte `material`.
2. Normalise les en-têtes et lignes de période vers 12 colonnes canoniques.
3. Évalue `FP-001`–`FP-007` selon les tolérances configurées et sépare `issues[]` de `skipped[]`.
4. Retourne le rapport `markdown`, `reportJson` et le récapitulatif `summary`.

## Commandes, outils et interface

Le plugin enregistre 1 outil en lecture seule (`R0`) dans DeepSeek Harness :

| Outil | Niveau de permission | Rôle principal |
| --- | --- | --- |
| `forecast_penalty` | `R0` (lecture seule) | Lit un registre JSON/YAML local d'évaluation des prévisions et retourne les écarts ligne par ligne |

Voir [docs/configuration.md](docs/configuration.md) pour tous les paramètres et formules.

## Configuration

Principales options de configuration :

| Option | Type | Défaut | Description |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/forecast-penalty.yaml` | Chemin du pack YAML de règles relatif à la racine du plugin |
| `disabledRules` | `string[]` | `[]` | IDs des règles à désactiver (rapportées dans `skipped`) |
| `onlyRules` | `string[]` | `[]` | Liste blanche des règles à exécuter ; vide exécute tout |
| `skipNotes` | `string` | `""` | Note ajoutée à chaque motif dans `skipped` |
| `timeoutMs` | `number` | `120000` | Budget de délai coopératif en millisecondes |

Détails complémentaires dans [docs/configuration.md](docs/configuration.md).

## Sécurité, permissions et limites connues

- **Lecture seule et hors ligne** : lit uniquement le registre fourni ; aucune écriture disque, aucun accès réseau, aucun appel de modèle externe.
- **Règles régionales de marché** : formules de précision, seuils d'exemption et tarifs unitaires varient selon la région ; le plugin n'intègre aucun tarif et ne statue pas sur l'exigibilité ou l'exemption d'une pénalité.
- **Formule de démonstration dans `FP-003`** : l'expression par défaut `forecast ÷ actual × 100` (tolérance 1,5 point de pourcentage) est un exemple ; remplacez-la par la formule de votre marché ou désactivez `FP-003` en production.
- **Assiette fournie par l'appelant dans `FP-004`** : vérifie `penalty = base × unitPrice` (tolérance `0.01`) ; l'utilisateur doit fournir `base`.

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1` (ESM pur)
- **Référence** : GB/T 12406—2022 (`FP-005`) et principes régionaux de règlement électrique

## Extensions et usage avancé

- **Adapter aux formules régionales** : copiez `rules/forecast-penalty.yaml`, modifiez `expression` et `tolerance` sous `FP-003`, puis indiquez le fichier via `rulesFile`.
- **Périodes multi-créneaux** : ajoutez un suffixe de créneau à `period` ou désactivez `FP-006`.
- **Désinstallation** : exécutez `dsh plugin --profile <name> remove dsh-forecast-penalty`.

## FAQ

**1. Pourquoi `FP-003` signale-t-il un écart alors que mon calcul respecte la règle provinciale ?**
La formule par défaut de `FP-003` n'est qu'un exemple de démonstration ; remplacez-la par votre formule locale ou ajoutez `"FP-003"` dans `disabledRules`.

**2. `FP-005` signale-t-il des libellés non ISO comme « 元 » ?**
Oui. `FP-005` contrôle les codes majuscules à 3 lettres (`CNY`, `USD`) selon GB/T 12406—2022 ; ajustez `pattern` si nécessaire.

**3. Que se passe-t-il lorsqu'une colonne manque dans le registre ?**
Les règles par colonne (`FP-002`, `FP-005`, `FP-006`, `FP-007`) apparaissent dans `skipped[]` avec motif au lieu de passer silencieusement.

## Écosystème et interopérabilité

Membre de la famille de plugins DSH PerryLink, il s'associe à `dsh-power-loss-split` et `dsh-power-ticket-check`. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` exécute `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` et `check:lockfile`. Sous licence [Apache-2.0](LICENSE).
