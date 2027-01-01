# Model Card — Pet MBTI Browser-Native ONNX Ranker (`pet_matcher_ranker.onnx`)

> **Reproducible Proof Notebook:** [`notebooks/Pet_MBTI_Matching_EDA_and_ONNX_Export.ipynb`](../notebooks/Pet_MBTI_Matching_EDA_and_ONNX_Export.ipynb)  
> Transparent engineering documentation for Pet MBTI's browser-native ONNX ranker covering scope, training provenance, empirical cross-validation metrics, known limitations, fairness mitigations, and cryptographic artifact verification.
>
> *Independent ONNX demo portfolio & PetFinder.my AI Fur Good entry · Not an official PetFinder.my service*

## 1. Model Overview & Intended Scope

Pet MBTI bundles a lightweight, MIT-licensed FP32 Multi-Layer Perceptron (ONNX opset 13, `16,497 bytes`) designed for zero-backend client-side browser execution via `onnxruntime-web` (`WASM`) with deterministic pure-JS protobuf parity fallback:

* **`public/models/pet_matcher_ranker.onnx` (`16,497 bytes`, MIT)**
  * **Architecture:** `MLP(28 -> 64 -> 32 -> 2, ReLU, in-graph Sigmoid)`
  * **Input:** `features [batch, 28] float32` = `[user_mbti_4d (-1..1, from 40-question 1-line Likert quiz: 10 items/axis, raw [-20, +20] / 20), user_lifestyle_3d (0..1), pet_features_21d]`
  * **Output:** `scores [batch, 2] float32` = `[match_score_0_1, longstay_risk_prob_0_1]`
  * **Intended Use:** Rank anonymized shelter companion profiles (`192` curated profiles across `16` archetypes) against a visitor's Animal MBTI and lifestyle preferences while estimating 100-day waiting probability (`AdoptionSpeed == 4`) so **Special Care Companions (`T1`)** and **Patiently Waiting Companions (`T2`)** receive fair visibility alongside **Ready to Bond (`T3`)** and **Playful Favorites (`T4`)**.

### Explicit Out-of-Scope Uses
- **NOT a veterinary, behavioral-safety, or clinical assessment tool:** Animal MBTI archetypes are a lighthearted, calibrated engagement proxy derived from listing descriptions and structured intake traits; they do not predict medical prognosis or guaranteed household compatibility.
- **NOT an official PetFinder.my production service:** Independent ONNX portfolio demo and hackathon entry; all shelter profiles are anonymized starter dataset records (`0` live scraping).

---

## 2. Training Data Provenance & Privacy Compliance

| Dataset / Artifact | Scope Used | Licensing / Governance | Privacy & Anti-Leakage Controls |
| --- | --- | --- | --- |
| **Kaggle PetFinder.my Adoption Prediction** (`train.csv`, `train_sentiment/*.json`, `train_metadata/*-1.json`) | `14,993` profiles (`8,132` dogs, `6,861` cats; `14,442` matched sentiment files) | Official Kaggle starter dataset (attribution preserved) | Zero live scraping; zero raw photos copied to `public/`; strict regex scrub of emails, phone numbers, URLs, social handles, and contact clauses verified by automated PII tests across all 192 curated profiles. |
| **Generated Weights & Code** (`notebooks/Pet_MBTI_Matching_EDA_and_ONNX_Export.ipynb`, `public/models/pet_matcher_ranker.onnx`) | MLP weights trained from scratch via pure NumPy/SciPy | **MIT** (commercial-safe) | Zero `CC BY-NC` or restricted pretrained weights included. |

---

## 3. Empirical Validation & Cross-Validation Metrics

### `pet_matcher_ranker.onnx` (Waiting-Time Estimation & Compatibility Ranking)
- **Target Prevalence (`AdoptionSpeed == 4`):** `27.99%` across `14,993` listings (`62.46%` for zero-photo listings).
- **5-Fold Stratified CV (`longstay_risk_prob`):**
  - MLP ROC-AUC: **`0.7428 ± 0.0048`** | PR-AUC: **`0.5107`**
  - Baseline L2 Logistic Regression: ROC-AUC `0.7041` | PR-AUC `0.4655` (`+0.0387` ROC-AUC / `+0.0452` PR-AUC gain)
- **15-State Leave-One-State-Out (LOSO) Spatial CV:**
  - Pooled ROC-AUC: **`0.7097`** (Macro state ROC-AUC: `0.7083`) | Pooled PR-AUC: **`0.4720`**
- **Joint Multi-Task Holdout (`match_score` + `longstay_risk_prob`):**
  - Waiting-Risk ROC-AUC: **`0.7432`** | PR-AUC: **`0.5320`**
  - Match Compatibility $R^2$: **`0.8424`** | MAE: **`0.0471`**
- **Observable-Only T1–T4 Tier Validation (Zero `AdoptionSpeed` Leakage):**
  - Special Care Companions (`T1_Urgent_Medical`, `n=515`): `35.92%` actual `Speed == 4`
  - Patiently Waiting Companions (`T2_LongStay_Risk`, `n=967`): `49.74%` actual `Speed == 4`
  - Ready to Bond (`T3_Growth_Boost`, `n=7,715`): `34.06%` actual `Speed == 4`
  - Playful Favorites (`T4_FastTrack_Ambassador`, `n=5,796`): `15.58%` actual `Speed == 4`
- **CPU `onnxruntime` Latency (40 runs):** `B=1` `p50 = 0.0104 ms` (`p95 = 0.0113 ms`); `B=192` `p50 = 0.0265 ms` (`p95 = 0.0304 ms`); max NumPy–ONNX parity diff `8.94e-8`.

---

## 4. Honest Limitations & Known Failure Modes

1. **Synthetic Match Label Grounding (`pet_matcher_ranker.onnx`):** While `longstay_risk_prob` is trained directly on real `AdoptionSpeed == 4` outcomes and the MBTI ↔ Household Cue correlation matrix is empirically validated on `14,993` listings (`18/20` Bonferroni-significant), real post-click user-to-pet interaction logs do not exist in the starter dataset. Thus `match_score` is trained on empirically grounded MBTI/lifestyle alignment targets and validated via synthetic A/B simulation (`n=2,000`), awaiting live telemetry calibration (`MBTI × PetCluster` interaction logs).
2. **Geographic & Temporal Shift:** Training data reflects historical Malaysian PetFinder.my listings (with LOSO ROC-AUC dropping `0.033` from `0.7428` stratified CV to `0.7097` unseen-state CV), requiring periodic retraining if deployed outside Malaysia.
3. **Age-Cohort Demographic Skew:** Over half (`53.0%`, `n = 7,952`) of training listings are `0–3m` babies with much shorter waiting times (`18.46%` `Speed == 4`) than `4–12m` young companions (`38.08%`), `13–36m` adults (`42.82%`), and `37m+` seniors (`34.03%`). All demographic and care-history intake covariates are modeled jointly strictly for statistical waiting-time estimation and fairness balancing—never surfaced as negative user advice.

---

## 5. Bias & Fairness Mitigations

- **16-Type Calibration Without Collapse:** ZCA decorrelation + Median/Z-score calibration eliminates skewed raw lexicon distributions, achieving `5.34%–7.09%` share across all 16 types (`H = 3.9957 / 4.000 bits`) while keeping `r >= 0.957` correlation with raw axes.
- **Fairness-Boosted Top-4 Exposure Quota:** Curated `pets_index.json` guarantees exact `2 T1 + 2 T2 + 4 T3 + 4 T4` per MBTI pool, and ranking enforces `>= 1` `T1`/`T2` companion in every Top-4 slate—reducing simulated exposure Gini from `0.8372 → 0.6327` and multiplying `T1`/`T2` support conversions `24.46×` (`13 → 318`).

---

## 6. Artifact Provenance & SHA-256 Registry

| Artifact | License | Opset / Precision | Size (Bytes) | SHA-256 Checksum |
| --- | --- | --- | ---: | --- |
| `public/models/pet_matcher_ranker.onnx` | MIT | Opset 13 / FP32 | `16,497` | `4308010886f03f20c615d012db6557a7899d53c5eaaedaaf671027e5f87d6f86` |

Verify locally at any time with:
```bash
python3 -m unittest discover -s tests -v
```
