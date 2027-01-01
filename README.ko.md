![Pet MBTI: The Quiet Match — Gentle Pet Matching Guided by Private On-Device ONNX](docs/assets/readme-banner.svg)

# Pet MBTI: The Quiet Match — 온디바이스 ONNX 동물 MBTI & 보호소 매칭

**[▶ 라이브 데모 실행](https://littlepsilon.github.io/pet-mbti/public/)** · **[🎬 2분 10초 데모 영상](https://www.youtube.com/watch?v=KvsHfPLwVP4)** · **[English](README.md)** · **한국어**

![Browser ONNX](https://img.shields.io/badge/ONNX%20Ranker-16%2C497%20B%20WASM-2f6f5e)
![Hosting Cost](https://img.shields.io/badge/1%2C000%20MAU-%240.00%2Fmo-a16b23)
![Static Audit](https://img.shields.io/badge/Static%20Audit-8%2F8%20Gates%20PASS-2f6f5e)
![License](https://img.shields.io/badge/License-MIT-2c2420)

> **Pet MBTI: The Quiet Match**는 누구나 친근하게 즐기고 공유하는 **16종 동물 MBTI 테스트**와 브라우저 내장 ONNX(`pet_matcher_ranker.onnx`, `16,497 B`) 보호소 매칭을 결합한 **Privacy-First 정적 웹 서비스**입니다. 모든 추론이 기기 내부(`0 B` 업로드)에서 실행되어 `1,000 MAU` 기준 유지비 **`$0.00/mo`** 로 상시 운영할 수 있습니다.

---

## 1. 기획 배경 & 제품 전략 (Product Positioning)

긴 자기소개나 일회성 데모와 달리 **반려동물 × MBTI**는 자발적 참여와 SNS 입소문을 이끌어내는 가장 강력한 포맷입니다. Pet MBTI는 결제 유료화 대신 **완성도 높은 무료 UX·데이터 투명성·`$0.00/mo` 영구 운영 구조**로 만든 이의 엔지니어링 신뢰를 오래 남기도록 설계했습니다.

| 비교 항목 | 16Personalities 벤치마킹 요소 | Pet MBTI 전략적 피벗 (Strategic Pivot) |
| :--- | :--- | :--- |
| **진입 & 문항 UX** | 가입 없는 10분 테스트로 입소문 극대화 | **가입 없이 40Q 1줄 Likert + 생활 3Q**(평균 `56.6자`, 읽기 부담 **`75%`↓**), 숫자키 `1–4`·도감 즉시 열람 |
| **캐릭터 & 판정** | 알파벳 대신 16개 캐릭터 아키타입 제시 | 친근한 **16종 동물 초상화** + **`45–55%` 구간 ‘균형 성향’ 배지**(억지 이분법 배제) |
| **감성 & 배려 UX** | 깔끔한 결과 요약 화면 | 클릭 회피형 **커서 펫 친구**, **사운드·꽃잎 기본 `OFF`**, **EN / 한국어 / BM** SVG 국기 무새로고침 전환 |
| **공유 바이럴리티** | 캡처·링크 공유에 최적화된 결과지 | Canvas 즉시 렌더링 **PNG 카드 3종** + **유형/4축 링크 2종**으로 무광고 자연 확산 |
| **비즈니스 · 인프라** | 무료 트래픽 뒤 유료 리포트·팀 구독 판매 | **100% 무료 공개** + 브라우저 WASM ONNX 추론으로 **서버비 `$0.00/mo` 영구 명함화** |

---

## 2. 핵심 기능 & 화면 프리뷰 (Feature Matrix & Gallery)

| 영역 | 구현 기능 및 사용자 경험 | 검증 기준 |
| :--- | :--- | :--- |
| **40Q+3 퀴즈 & 도감** | 한 줄 질문 `40`개 + 생활 습관 `3`개, 실시간 ‘✦ 성향 메모’, 예상 잔여 시간, `Backspace` 되돌리기, 16종 도감 바로 보기 | `EN \| KO \| BM` 3개국어 동시 검증 |
| **결과지 & 오늘의 점괘** | 16종 동물 초상화, 4축 비율 막대(`45–55%` 균형 배지), 행동 패턴 3종·짝꿍/티격태격 유형, 매일 갱신되는 **3종 점괘** | 교차 응답 `50%/50%` 4축 균형 배지 검증 |
| **ONNX 보호소 Top-4** | 주거·활동·가정 조건 변경 시 `192`마리(`16×12`) 풀을 브라우저 ONNX로 즉시 재순위화, `T1`/`T2` 공정 노출 보장 | CPU ORT `B=192` `p50 = 0.0265 ms` |
| **오프라인 PWA & 안정성** | Service Worker(`v1.9.0`) 캐싱, 데스크톱(`1280×800`)·모바일(`360×780`) 가로 넘침 `0 px`, 콘솔/페이지 에러 `0`건 | Headless Edge 실측 + 8-Gate Audit |

| 첫 화면 · 16종 도감 (`01`) | 40Q 퀴즈 · 커서 펫 (`02`) | ENFJ 결과 카드 · 공유 바 (`03`) |
| :---: | :---: | :---: |
| ![Hero and Gallery](docs/screenshots/ko/01_hero_and_gallery.png) | ![Quiz with Pet](docs/screenshots/ko/02_quiz_with_pet.png) | ![Result Card](docs/screenshots/ko/03_result_card.png) |
| **ONNX 보호소 Top-4 (`04`)** | **보고서 시트 PNG (`08`)** | **스토리 카드 PNG (`09`)** |
| ![Shelter Matches](docs/screenshots/ko/04_shelter_matches.png) | ![Report Sheet Sample](docs/screenshots/ko/08_report_sheet_sample.png) | ![Story Card Sample](docs/screenshots/ko/09_story_card_sample.png) |

| Tab 2 엔지니어링 & 데이터 (`07`) | 모바일 360×780 히어로 (`06`) |
| :---: | :---: |
| ![ONNX Insights](docs/screenshots/ko/07_onnx_insights.png) | ![Mobile Hero](docs/screenshots/ko/06_mobile_hero.png) |

| 공유 자산 (PNG 3종 · 링크 2종) | 규격 / URL 패턴 | 활용 용도 |
| :--- | :--- | :--- |
| **종합 보고서 시트 (PNG)** | `1600×1000` (가로형) | 블로그, 카페, 포트폴리오, PC 화면 저장 |
| **감성 기념 카드 (PNG)** | `1080×1350` (4:5 세로형) | 인스타그램 피드, 메신저 사진 공유·보관 |
| **스토리 카드 (PNG)** | `1080×1920` (9:16 세로형) | 인스타그램 스토리, 숏폼 배경 |
| **유형 링크 / 4축 전체 링크** | `?type=ENFJ&lang=ko#oracle` · `?type=ESTJ&axes=50,50,50,50...` | 유형만 가볍게 공유 / 4축 수치까지 정밀 비교 |

---

## 3. 시스템 아키텍처 (System Architecture)

```mermaid
flowchart LR
    U["Single 40Q+3 Flow<br/>(EN · KO · BM / 0 B Upload)"] --> S["Client Scoring & UX<br/>(16 Archetypes · Balanced 45–55% · 3 Fortunes · 3 PNG Exports)"]
    S -->|"user_mbti_4d + lifestyle_3d"| O["pet_matcher_ranker.onnx<br/>(16,497 B · ORT WASM + JS Parity)"]
    I["pets_index.json<br/>(192 Curated Profiles · 21d Features)"] -->|"Batch 192 × 28f"| O
    O -->|"match_score + longstay_risk_prob"| F["Fairness Top-4 Slate<br/>(T1/T2 ≥ 1 Quota · SW v1.9.0 Offline)"]
```

- **Zero-Backend Privacy**: 퀴즈 응답, 점괘, Canvas PNG 렌더링, `192`개 프로필 배치 추론이 모두 브라우저 메모리에서만 실행됩니다(`0 B` 서버 전송).
- **WASM + Pure-JS 이중 실행**: `onnxruntime-web@1.20.1` WASM 우선 추론 후, 환경 제약 시 순수 JS 프로토버퍼 파서가 동일 수치로 폴백합니다.

---

## 4. 데이터 과학 & 온디바이스 ONNX (`Data Science & ML`)

모든 지표는 Kaggle **PetFinder.my Adoption Prediction** (`14,993`건: 강아지 `8,132`, 고양이 `6,861`, 감성 JSON 매칭 `14,442`) 분석 결과이며 `public/data/benchmarks.json` 및 `docs/MODEL_CARD.md`에서 검증됩니다.

- **아기 동물 편향 보정 (ZCA + Median Calibration)**: 전체의 **`53.0%`**(`n = 7,952`)가 `0–3개월` 아기 동물이라 단순 분류 시 특정 외향형에 쏠리는 문제를 **ZCA 비상관화 + 중앙값 Z-score(`tanh(z/1.4)`)** 로 해결했습니다. 16유형 점유율은 **`5.34%–7.09%`**, Shannon 엔트로피는 **`3.9957 / 4.000 bits`**, 원본 4축 상관계수는 **$r = 0.9566–0.9823$**(`EI 0.9702`, `SN 0.9623`, `TF 0.9823`, `JP 0.9566`)을 유지합니다.
- **Day-0 Cold-Start 브리지**: 입양자 로그가 없는 초기 환경을 위해 설명문 내 5대 가정 환경 단서와 4축을 교차 검정해 **`18 / 20`개 쌍에서 Bonferroni 유의($\alpha = 0.0025$) $\chi^2$** 를 입증했습니다(`E/I × active 3.72×`, `F/T × patient 2.34×`, `J/P × kids 1.78×`).
- **타깃 누수 없는 `T1–T4` 등급 검증**: `AdoptionSpeed` 입력 누수 없이 입소 시점 속성만으로 나눈 4개 등급이 실제 100일 이상 장기 대기율(`Speed == 4`, 전체 평균 `27.99%`)을 정확히 변별합니다 — **`T2` `49.74%`**(`n=967`), **`T1` `35.92%`**(`n=515`), **`T3` `34.06%`**(`n=7,715`), **`T4` `15.58%`**(`n=5,796`).

| 모델 / 실험 | 핵심 구조 & 설정 | 검증 지표 (Observed Benchmarks) |
| :--- | :--- | :--- |
| **`pet_matcher_ranker.onnx`** | `MLP(28 → 64 → 32 → 2)`, `16,497 B` FP32 (Opset 13, MIT) | 5-Fold ROC-AUC **`0.7428 ± 0.0048`** (`PR 0.5107`, LogReg `0.7041`) · 15-State LOSO **`0.7097`** · Match **$R^2 = 0.8424$** (`MAE 0.0471`) · CPU ORT `B=192` **`p50 = 0.0265 ms`** (`B=1` `0.0104 ms`) |
| **Fairness A/B 시뮬레이션** | `n = 2,000` 가상 입양자 (`8,000`회 노출, Top-4 내 `T1/T2 ≥ 1`) | `T1/T2` 관심·후원 전환 **`13 → 318`건 (`24.46×`)** · `T1/T2` 노출 비중 `5.25% → 69.34%` · 전체 전환율 `9.05% → 21.00%` · 노출 Gini **`0.8372 → 0.6327`** |

| 코호트 & T1–T4 등급 검증 (`Figure 1`) | 16유형 보정 & Day-0 브리지 (`Figure 2`) | 공정성 A/B & 1,000 MAU 경제성 (`Figure 4`) |
| :---: | :---: | :---: |
| ![Adoption Cohorts and Tiers](docs/figures/01_adoption_cohorts_and_tiers.png) | ![MBTI Calibration and Bridge](docs/figures/02_mbti_calibration_and_bridge.png) | ![Fairness AB and Economics](docs/figures/04_fairness_ab_and_economics.png) |

---

## 5. 정적 웹 엔지니어링 · 비용 · 저장소 구조

- **8-Gate 보안·품질 검증 (`8/8 PASS`)**: `public/asset-manifest.json` 기준 **`41`개 SHA-256 검증 에셋**, 총 번들 **`1.37 MB`**(`1,439,095 B`), 퍼스트파티 JS **`10`개**(`sw.js` + `js/*`), **XSS 싱크 `0`건**(`innerHTML`/`eval` 전면 배제), 엄격한 **CSP**, **WCAG 2.2 AA** 기본 접근성, **Service Worker `v1.9.0`** 오프라인 캐싱을 모두 자동 검증합니다.

| 1,000 MAU 아키텍처 (`2,400` 세션 / `5,280` 추론) | 월 유지비 | 1,000 추론당 비용 | 정적 엣지 대비 연간 절감 |
| :--- | ---: | ---: | ---: |
| **Static Edge + Browser ONNX (GitHub Pages)** | **`$0.00 / mo`** | **`$0.00`** | 기준 (`0.439 GB/mo` / 무료 `100 GB` 중 `0.44%`) |
| Managed 1-vCPU Container + HTTPS Ingress | `$29.00 / mo` | `$5.4924` | 연간 **`$348`** 절감 |

```text
pet-mbti/
├── _config.yml             # GitHub Pages Jekyll 설정 (https://littlepsilon.github.io/pet-mbti)
├── _layouts/default.html   # 포트폴리오 문서 셸 (Warm Botanical 테마, Mermaid·KaTeX 지원)
├── assets/css/pages.css    # public/css/style.css와 100% 동기화된 Warm Botanical 스타일시트
├── .github/workflows/      # CI/CD: 8-Gate 감사 + 테스트 통과 시 GitHub Pages 자동 배포
├── public/                 # 정적 PWA (index.html, sw.js v1.9.0, 9 JS, 16종 초상화, pets_index.json, pet_matcher_ranker.onnx)
├── docs/                   # DATA_ANALYSIS.md, MODEL_CARD.md, Pet_MBTI_Omakase_Edition.pdf, figures/, screenshots/
└── notebooks/              # 단독 실행 가능한 EDA · ZCA 보정 · 5-Fold/LOSO · ONNX 내보내기 노트북
```

---

## 6. 로컬 실행 · 문서 인덱스 · 규정 고지

```bash
# 1. 백엔드 없이 정적 웹 앱 로컬 실행
python -m http.server 8080 -d public

# 2. 의존성 설치 후 8-Gate 감사 및 통합 테스트 실행
# 별도 Python 패키지 없이 정적 HTTP 서버로 public/index.html 바로 실행
python -m unittest discover -s tests -v
```

| 문서 / 아티팩트 | 설명 |
| :--- | :--- |
| **[발표 자료 (PDF)](docs/Pet_MBTI_Omakase_Edition.pdf)** | 8슬라이드 에디토리얼 쇼케이스 발표 자료 (Dark → Light Omakase Edition) |
| [`docs/DATA_ANALYSIS.md`](docs/DATA_ANALYSIS.md) | `14,993`건 코호트, ZCA 보정, Day-0 $\chi^2$ 브리지, `T1–T4` 및 A/B 시뮬레이션 보고서 |
| [`docs/MODEL_CARD.md`](docs/MODEL_CARD.md) | `pet_matcher_ranker.onnx` 모델 범위, 교차검증 수치, 한계점 및 SHA-256 레지스트리 |
| [`notebooks/Pet_MBTI_Matching_EDA_and_ONNX_Export.ipynb`](notebooks/Pet_MBTI_Matching_EDA_and_ONNX_Export.ipynb) | 전체 데이터 파이프라인, 교차검증/LOSO 및 ONNX 내보내기 재현 노트북 |

- **비공식 프로젝트 고지**: Kaggle *PetFinder.my – AI Fur Good* 공개 스타터 데이터셋 기반의 독립 포트폴리오·출품작이며 **PetFinder.my의 공식 서비스가 아닙니다.**
- **Zero-PII & 무크롤링**: 라이브 웹 크롤링(`0`건)과 원본 동물 사진 재배포(`0`장) 없이 `192`개 익명 프로필 전체의 이메일·전화번호·URL·SNS 핸들 제거를 자동 테스트로 검증했습니다.
- **라이선스 & 참고**: 소스 코드 및 ONNX 가중치 MIT 라이선스(`LICENSE`); 16Personalities UX 벤치마킹.
