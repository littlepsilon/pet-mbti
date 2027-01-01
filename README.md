![Pet MBTI: The Quiet Match — Gentle Pet Matching Guided by Private On-Device ONNX](docs/assets/readme-banner.svg)

# Pet MBTI: The Quiet Match — Private On-Device ONNX Animal MBTI & Shelter Matcher

**[▶ Launch Live Demo](https://littlepsilon.github.io/pet-mbti/public/)** · **[🎬 Watch 2m 10s Video](https://www.youtube.com/watch?v=KvsHfPLwVP4)** · **English** · **[한국어](README.ko.md)**

![Browser ONNX](https://img.shields.io/badge/ONNX%20Ranker-16%2C497%20B%20WASM-2f6f5e)
![Hosting Cost](https://img.shields.io/badge/1%2C000%20MAU-%240.00%2Fmo-a16b23)
![Static Audit](https://img.shields.io/badge/Static%20Audit-8%2F8%20Gates%20PASS-2f6f5e)
![License](https://img.shields.io/badge/License-MIT-2c2420)

> **Pet MBTI: The Quiet Match** pairs an approachable **16-animal MBTI experience** with a private in-browser ONNX shelter companion matcher (`pet_matcher_ranker.onnx`, `16,497 B`) in a **zero-backend static web app**. Every interaction executes locally in browser RAM (`0 B` uploaded), keeping personal answers private and permanent hosting at **`$0.00/mo`** per `1,000 MAU`.

---

## 1. Product Positioning & Strategy

Rather than presenting a dry standalone ML demo, **Pet MBTI** uses the universal warmth of pets and social personality sharing to build lasting organic reach and transparent engineering proof at zero hosting cost.

| Dimension | 16Personalities Benchmark | Pet MBTI Strategic Design |
| :--- | :--- | :--- |
| **Entry & Quiz UX** | Zero-signup ~10-minute quiz drives viral entry | **Zero-signup 40Q 1-line Likert + 3 lifestyle prompts** (`56.6` chars avg in KO, **`75%` less reading load**), `1–4` hotkeys & quick archetype gallery |
| **Identity & Nuance** | 16 memorable human archetypes over raw letters | **16 storybook animal portraits** + **`45–55%` "Balanced" axis badge** (no forced binary extremes) |
| **Calm Polish & Locale** | Clean multi-language summary cards | Non-blocking **cursor-following pet companion**, **Sound & Petals `OFF` by default**, seamless **`EN` / `한국어` / `BM`** SVG-flag switch |
| **Organic Sharing** | Screenshot-friendly trait bars | On-device Canvas **3 PNG formats** + **2 share link modes** (archetype-only vs full 4-axis breakdown) |
| **Longevity & Infra** | Freemium funnel behind paid reports | **100% free public showcase** running purely client-side at **`$0.00/mo`** permanent static hosting |

---

## 2. Core Features & Visual Preview

| Area | Implemented Capability | Verification |
| :--- | :--- | :--- |
| **40Q+3 Quiz & Gallery** | `40` single-line behavioral items + `3` home-rhythm prompts, instant Pattern Notes, ETA badge, `Backspace` undo, 16-type gallery | Verified across `EN \| KO \| BM` |
| **Result Sheet & Oracle** | `16` `512×512` animal portraits, 4-axis bars (`45–55%` Balanced badges), 3 behavioral insights, compatibility & daily rotating **3 fortunes** | Tested alternating `50%/50%` 4-axis badges |
| **ONNX Top-4 Matcher** | Updates `192` shelter profiles (`16×12`) dynamically when housing, activity, or household filters change while keeping `T1`/`T2` companions visible | CPU ORT `B=192` `p50 = 0.0265 ms` |
| **Offline PWA & Stability** | Service Worker (`v1.9.0`), zero horizontal overflow on desktop (`1280×800`) and mobile (`360×780`), zero console/page errors | Headless Edge QA + 8-Gate Audit |

| Home & 16-Type Gallery (`01`) | 40Q Quiz & Companion Pet (`02`) | ENFJ Result & Share Bar (`03`) |
| :---: | :---: | :---: |
| ![Hero and Gallery](docs/screenshots/en/01_hero_and_gallery.png) | ![Quiz with Pet](docs/screenshots/en/02_quiz_with_pet.png) | ![Result Card](docs/screenshots/en/03_result_card.png) |
| **ONNX Top-4 Shelter Matches (`04`)** | **Summary Report PNG (`08`)** | **9:16 Story Card PNG (`09`)** |
| ![Shelter Matches](docs/screenshots/en/04_shelter_matches.png) | ![Report Sheet Sample](docs/screenshots/en/08_report_sheet_sample.png) | ![Story Card Sample](docs/screenshots/en/09_story_card_sample.png) |

| Tab 2 Data & ONNX Insights (`07`) | Mobile 360×780 Layout (`06`) |
| :---: | :---: |
| ![ONNX Insights](docs/screenshots/en/07_onnx_insights.png) | ![Mobile Hero](docs/screenshots/en/06_mobile_hero.png) |

| Export / Share Artifact | Specification / URL Format | Intended Use |
| :--- | :--- | :--- |
| **Summary Report Sheet (PNG)** | `1600×1000` landscape canvas | Blogs, portfolios, desktop saves |
| **Portrait Social Card (PNG)** | `1080×1350` (4:5 portrait) | Feeds, group chats, messaging |
| **Vertical Story Card (PNG)** | `1080×1920` (9:16 vertical) | Stories and vertical short-form posts |
| **Type-Only / Full-Axis Links** | `?type=ENFJ&lang=en#oracle` · `?type=ESTJ&axes=50,50,50,50...` | Lightweight type ping vs exact 4-axis comparison |

---

## 3. System Architecture

```mermaid
flowchart LR
    U["Single 40Q+3 Flow<br/>(EN · KO · BM / 0 B Upload)"] --> S["Client Scoring & UX<br/>(16 Archetypes · Balanced 45–55% · 3 Fortunes · 3 PNG Exports)"]
    S -->|"user_mbti_4d + lifestyle_3d"| O["pet_matcher_ranker.onnx<br/>(16,497 B · ORT WASM + JS Parity)"]
    I["pets_index.json<br/>(192 Curated Profiles · 21d Features)"] -->|"Batch 192 × 28f"| O
    O -->|"match_score + longstay_risk_prob"| F["Fairness Top-4 Slate<br/>(T1/T2 ≥ 1 Quota · SW v1.9.0 Offline)"]
```

- **Zero-Backend Privacy**: Quiz scoring, daily fortunes, Canvas PNG rendering, and `192`-profile batch inference run strictly in browser RAM (`0 B` uploaded).
- **WASM + Pure-JS Fallback**: Prioritizes `onnxruntime-web@1.20.1` WASM execution, backed by a deterministic pure-JS protobuf MLP parser for parity across constrained browsers.

---

## 4. Data Science & On-Device ONNX

All empirical metrics below come from Kaggle **PetFinder.my Adoption Prediction** (`14,993` listings: `8,132` dogs, `6,861` cats, `14,442` NLP sentiment files) and are verified in `public/data/benchmarks.json` and `docs/MODEL_CARD.md`.

- **Balanced 16-Type Calibration (ZCA + Median)**: Because **`53.0%`** (`n = 7,952`) of listings are `0–3m` babies with overwhelmingly playful text, naive keyword thresholds collapse into extroverted types. ZCA whitening plus median Z-score calibration (`tanh(z / 1.4)`) yields uniform **`5.34%–7.09%`** archetype coverage and **`3.9957 / 4.000 bits`** Shannon entropy while preserving raw axis correlation (**$r = 0.9566–0.9823$**).
- **Day-0 Cold-Start Bridge**: Without historical `(User_MBTI, Adopted_Pet)` pairs, crossing 5 rescuer-stated household cues against pet MBTI axes yields **`18 / 20`** Bonferroni-significant $\chi^2$ associations ($\alpha = 0.0025$), led by `E/I × active` (**`3.72×`**), `F/T × patient` (**`2.34×`**), and `J/P × kids` (**`1.78×`**).
- **Leakage-Free `T1–T4` Intake Tiers**: Assigning discovery tiers from intake attributes alone cleanly stratifies actual 100-day waiting rates (`AdoptionSpeed == 4`, overall `27.99%`): **`T2` `49.74%`** (`n=967`), **`T1` `35.92%`** (`n=515`), **`T3` `34.06%`** (`n=7,715`), and **`T4` `15.58%`** (`n=5,796`).

| Component | Specification | Observed Benchmark Metrics |
| :--- | :--- | :--- |
| **`pet_matcher_ranker.onnx`** | `MLP(28 → 64 → 32 → 2)`, `16,497 B` FP32 (Opset 13, MIT) | 5-Fold ROC-AUC **`0.7428 ± 0.0048`** (`PR 0.5107` vs LogReg `0.7041`) · 15-State LOSO **`0.7097`** · Match **$R^2 = 0.8424$** (`MAE 0.0471`) · CPU ORT `B=192` **`p50 = 0.0265 ms`** |
| **Fairness A/B Simulation** | `n = 2,000` synthetic adopters (`8,000` slate-4 impressions, `T1/T2 ≥ 1`) | `T1/T2` conversions **`13 → 318` (`24.46×` lift)** · `T1/T2` exposure `5.25% → 69.34%` · overall conversion `9.05% → 21.00%` · Exposure Gini **`0.8372 → 0.6327`** |

| Cohorts & `T1–T4` Validation (`Figure 1`) | 16-Type Balance & $\chi^2$ Bridge (`Figure 2`) | Fairness A/B & Economics (`Figure 4`) |
| :---: | :---: | :---: |
| ![Adoption Cohorts and Tiers](docs/figures/01_adoption_cohorts_and_tiers.png) | ![MBTI Calibration and Bridge](docs/figures/02_mbti_calibration_and_bridge.png) | ![Fairness AB and Economics](docs/figures/04_fairness_ab_and_economics.png) |

---

## 5. Static Web Engineering, Economics & Structure

- **8-Gate Security & Quality Audit (`8/8 PASS`)**: Enforces `public/asset-manifest.json` SHA-256 verification across **`41` assets** (`1.37 MB` / `1,439,095 B` bundle), **`10` first-party JS files** with **`0` unsafe XSS sinks** (`innerHTML`/`eval` banned), strict **CSP**, **WCAG 2.2 AA** navigation/contrast, and offline **Service Worker `v1.9.0`**.

| 1,000 MAU Architecture (`2,400` sessions / `5,280` inferences) | Monthly Cost | Cost / 1k Inferences | Annual Savings vs Baseline |
| :--- | ---: | ---: | ---: |
| **Static Edge + Browser ONNX (GitHub Pages)** | **`$0.00 / mo`** | **`$0.00`** | Baseline (`0.439 GB/mo`, `0.44%` of `100 GB` free tier) |
| Managed 1-vCPU Container + HTTPS Ingress | `$29.00 / mo` | `$5.4924` | Saves **`$348 / yr`** |

```text
pet-mbti/
├── _config.yml             # GitHub Pages Jekyll config (https://littlepsilon.github.io/pet-mbti)
├── _layouts/default.html   # Portfolio docs shell (Warm Botanical theme, Mermaid & KaTeX)
├── assets/css/pages.css    # Warm Botanical stylesheet synced 1:1 with public/css/style.css
├── .github/workflows/      # CI/CD: 8-Gate audit + unit tests → GitHub Pages auto-deploy
├── public/                 # Static PWA (index.html, sw.js v1.9.0, 9 JS modules, 16 portraits, pets_index.json, pet_matcher_ranker.onnx)
├── docs/                   # DATA_ANALYSIS.md, MODEL_CARD.md, Pet_MBTI_Omakase_Edition.pdf, figures/, screenshots/
└── notebooks/              # Self-contained EDA, ZCA calibration, 5-Fold/LOSO & ONNX export notebook
```

---

## 6. Quickstart, Documentation & Compliance

```bash
# 1. Serve static app locally (no backend required)
python -m http.server 8080 -d public

# 2. Install test/build deps and verify 8-Gate audit + unit tests
# Open public/index.html via any static HTTP server (zero Python dependencies required)
python -m unittest discover -s tests -v
```

| Document / Artifact | Purpose |
| :--- | :--- |
| **[Presentation Deck (PDF)](docs/Pet_MBTI_Omakase_Edition.pdf)** | 8-slide editorial showcase deck (Dark → Light Omakase Edition) |
| [`docs/DATA_ANALYSIS.md`](docs/DATA_ANALYSIS.md) | Full `14,993`-profile statistics, ZCA calibration, Day-0 $\chi^2$, `T1–T4` & A/B dossier |
| [`docs/MODEL_CARD.md`](docs/MODEL_CARD.md) | Scope, cross-validation metrics, limitations, and SHA-256 provenance for `pet_matcher_ranker.onnx` |
| [`notebooks/Pet_MBTI_Matching_EDA_and_ONNX_Export.ipynb`](notebooks/Pet_MBTI_Matching_EDA_and_ONNX_Export.ipynb) | End-to-end reproducible EDA, CV/LOSO evaluation, and ONNX export notebook |

- **Non-Official Notice**: Independent portfolio project & Kaggle *PetFinder.my – AI Fur Good* starter-data entry; **not an official PetFinder.my service.**
- **Zero Scraping & Zero PII**: Built exclusively from starter CSV/JSON data (`0` live scraping, `0` raw listing photos redistributed); automated tests verify complete stripping of emails, phone numbers, URLs, and handles across all `192` curated profiles.
- **License & Reference**: MIT License (`LICENSE`) covering source code and trained ONNX weights; UX benchmarked against 16Personalities.
