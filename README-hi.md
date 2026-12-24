# dsh-forecast-penalty

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · ऑफ़लाइन स्थानीय केवल-पढ़ने वाला प्लगइन
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **5,489** (2026-10-07 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-forecast-penalty); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-forecast-penalty` बिजली-बाजार अनुबंध प्रबंधन और निपटान टीमों के लिए DeepSeek Harness (DSH) का एक ऑफ़लाइन, केवल-पढ़ने वाला चेकिंग प्लगइन है। यह JSON या YAML पूर्वानुमान-सटीकता मूल्यांकन खाता-बही पढ़ता है और 7 डेटा-संचालित नियम (`FP-001` से `FP-007`) चलाता है।

![dsh-forecast-penalty tool card screenshot](docs/assets/dsh-forecast-penalty-tool-card-2026-12-13.png)

## त्वरित शुरुआत

### 1. प्लगइन इंस्टॉल करें

```bash
dsh plugin --profile <name> add dsh-forecast-penalty
```

या Git चैनल से इंस्टॉल करें:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-forecast-penalty
```

### 2. ऑफ़लाइन त्वरित जांच चलाएँ

पैकेज बनाएँ और बंडल किया गया नमूना (`samples/quickstart/input/FP-001-unsafe.json`) चलाएँ:

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

अपेक्षित सारांश आउटपुट: `forecast_penalty: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 0`).

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. DSH सत्र के अंदर चलाएँ

अपनी मूल्यांकन खाता-बही पर `forecast_penalty` चलाने के लिए DeepSeek Harness से कहें:

```text
Run forecast_penalty on samples/quickstart/input/FP-001-unsafe.json.
```

## मुख्य क्षमताएँ

- **7 कॉन्फ़िगर करने योग्य नियम (`FP-001`–`FP-007`)**: विषय/बाजार हेडर, पार्स करने योग्य पूर्वानुमान मान, कॉन्फ़िगर करने योग्य सटीकता सूत्र (`FP-003`), जुर्माना अंकगणित (`FP-004`), 3-अक्षर मुद्रा कोड, अद्वितीय अवधि और प्लेसहोल्डर जांचता है।
- **कॉन्फ़िगर करने योग्य सूत्र इंजन**: `FP-003` और `FP-004` बिना कोड बदले YAML में `divide`, `product`, `sum`, `subtract`, `percent`, `scale` और `tolerance` का समर्थन करते हैं।
- **पारदर्शी `skipped` रिपोर्टिंग और गंभीरता सीमाएँ**: अनुपस्थित कॉलम `skipped[]` में दर्ज होते हैं; सूत्र नियम `info` और सिद्धांत नियम `warn` पर सीमित हैं।
- **फ़ॉर्मेटेड संख्यात्मक पार्सिंग**: मूल हेडर सुरक्षित रखते हुए हज़ार विभाजक और प्रतिशत चिह्न संभालता है।

## यह कैसे काम करता है

![dsh-forecast-penalty workflow diagram](docs/assets/dsh-forecast-penalty-flow-v5-light.svg)

1. स्रोत फ़ाइलों को बदले बिना `file` या इनलाइन `material` से खाता-बही लोड करता है।
2. 12 मानक कॉलम में हेडर और अवधि फ़ील्ड सामान्यीकृत करता है।
3. `FP-001`–`FP-007` का मूल्यांकन करता है और `issues[]` व `skipped[]` अलग करता है।
4. संरचित `markdown` रिपोर्ट, `reportJson` और `summary` लौटाता है।

## कमांड, टूल और UI

प्लगइन DeepSeek Harness में 1 केवल-पढ़ने वाला (`R0`) टूल पंजीकृत करता है:

| टूल नाम | अनुमति स्तर | उद्देश्य |
| --- | --- | --- |
| `forecast_penalty` | `R0` (केवल-पढ़ने के लिए) | स्थानीय JSON/YAML पूर्वानुमान-सटीकता खाता-बही पढ़ता है और पंक्ति-स्तरीय निष्कर्ष लौटाता है |

पूर्ण पैरामीटर और सूत्र विकल्पों के लिए [docs/configuration.md](docs/configuration.md) देखें।

## कॉन्फ़िगरेशन

मुख्य प्लगइन कॉन्फ़िगरेशन विकल्प नीचे सारांशित हैं:

| कुंजी | प्रकार | डिफ़ॉल्ट | विवरण |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/forecast-penalty.yaml` | प्लगइन रूट के सापेक्ष YAML नियम पैक का पथ |
| `disabledRules` | `string[]` | `[]` | अक्षम किए जाने वाले नियम ID (`skipped` में सूचीबद्ध) |
| `onlyRules` | `string[]` | `[]` | चलाने वाले नियम ID की अनुमति सूची; खाली होने पर सभी चलते हैं |
| `skipNotes` | `string` | `""` | प्रत्येक `skipped` कारण में जोड़ा गया वैकल्पिक नोट |
| `timeoutMs` | `number` | `120000` | मिलीसेकंड में सहयोगी टाइमआउट बजट |

नियम-स्तरीय पैरामीटर (`expression`, `tolerance`, `pattern`, `terms`) के लिए [docs/configuration.md](docs/configuration.md) देखें।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **केवल-पढ़ने के लिए और ऑफ़लाइन**: मूल फ़ाइलों को नहीं बदलता, डिस्क पर नहीं लिखता, नेटवर्क कॉल नहीं करता।
- **बाजार नियम, राष्ट्रीय मानक नहीं**: सटीकता सूत्र, छूट सीमाएँ और इकाई मूल्य क्षेत्रीय बाजार नियमों पर निर्भर करते हैं।
- **`FP-003` में डिफ़ॉल्ट उदाहरण सूत्र**: `forecast ÷ actual × 100` केवल प्रदर्शन हेतु है; उत्पादन से पहले बदलें।
- **`FP-004` में कॉलर द्वारा प्रदत्त आधार**: `penalty = base × unitPrice` (सहिष्णुता `0.01`) जांचता है।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25` (शुद्ध ESM)
- **संदर्भ आधार**: `FP-005` के लिए GB/T 12406—2022; शेष के लिए क्षेत्रीय निपटान सिद्धांत

## विस्तार और उन्नत उपयोग

- **क्षेत्रीय सूत्रों के अनुकूल**: `rules/forecast-penalty.yaml` कॉपी करें, `FP-003` में `expression` व `tolerance` अपडेट करें और `rulesFile` इंगित करें।
- **बहु-स्लॉट अवधियाँ**: `period` में समय-स्लॉट प्रत्यय जोड़ें या `FP-006` अक्षम करें।
- **अनइंस्टॉल**: `dsh plugin --profile <name> remove dsh-forecast-penalty` चलाएँ।

## सामान्य प्रश्न

**1. मेरा प्रांतीय सूत्र मेल खाने पर भी `FP-003` ने अंतर क्यों दिखाया?**  
डिफ़ॉल्ट `FP-003` अभिव्यक्ति केवल प्रदर्शन प्लेसहोल्डर है; इसे अपने बाजार की परिभाषा से बदलें।

**2. क्या `FP-005` गैर-ISO मुद्रा लेबल जैसे "元" को चिह्नित करता है?**  
हाँ। यह GB/T 12406—2022 के अनुसार 3-अक्षर अपरकेस कोड (`CNY`, `USD`) सत्यापित करता है।

**3. यदि कोई कॉलम खाता-बही से गायब हो तो क्या होता है?**  
कॉलम नियम (`FP-002`, `FP-005`, `FP-006`, `FP-007`) स्पष्टीकरण के साथ `skipped[]` में दर्ज होते हैं।

## पारिस्थितिकी तंत्र और अंतरसंचालनीयता

यह प्लगइन PerryLink DSH प्लगइन परिवार का हिस्सा है और `dsh-power-loss-split` तथा `dsh-power-ticket-check` के साथ जुड़ता है। [docs/family.md](docs/family.md) में सभी 99 प्लगइन देखें।

## विकास और लाइसेंस

### स्थानीय विकास और सत्यापन

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` और `check:lockfile` चलाता है।

### लाइसेंस

[Apache-2.0](LICENSE) लाइसेंस के तहत।

<!-- automd:footer -->
