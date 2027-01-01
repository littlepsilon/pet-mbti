/**
 * Pet MBTI Main Boot & Quiz Orchestrator
 * Coordinates trilingual EN/KO/MS state, the seamless 40+3 Animal MBTI quiz,
 * result profile rendering, live browser ONNX shelter matching, and module
 * controllers for Insights Panel, Sensory FX, and Runtime Cache.
 * Strictly Zero-XSS Safe DOM (0 dangerous HTML sinks).
 */

import { renderPetSpeciesSvg } from "./avatars.js";
import { initOnnxEngine, runPetMatcherBatch } from "./onnx_engine.js";
import { exportOracleCardPng, exportReportSheetPng, exportStoryCardPng } from "./card_export.js";
import {
  el,
  mountSafeSvg,
  mountPortrait,
  showToast,
  pickLocalized,
  formatDateIso,
} from "./dom_utils.js";
import { createRuntimeCacheController } from "./runtime_cache.js";
import { createInsightsPanelController } from "./insights_panel.js";
import { createSensoryController, createQuizCompanion } from "./sensory_fx.js";
import {
  SUPPORTED_LANGS,
  COMPANION_CHEERS,
  TIER_LABELS,
  CUE_LABELS,
  MBTI_AXIS_LABELS,
  getSafeUiText,
} from "./i18n.js";

const MBTI_ORDER = [
  "INTJ", "INTP", "ENTJ", "ENTP",
  "INFJ", "INFP", "ENFJ", "ENFP",
  "ISTJ", "ISFJ", "ESTJ", "ESFJ",
  "ISTP", "ISFP", "ESTP", "ESFP",
];
const VALID_TABS = ["oracle", "transparency"];
const HERO_SHOWCASE_TYPES = ["INTJ", "ENFP", "INFP", "ENFJ"];
const AXIS_KEYS = ["EI", "SN", "TF", "JP"];

/**
 * Create a clean, resettable container for seamless 40+3 quiz progress.
 *
 * @param {number} [quizLen]
 * @returns {object}
 */
function createQuizSessionState(quizLen = 20) {
  return {
    step: 0,
    answers: new Array(quizLen).fill(null),
    lifestyleAnswers: [0.5, 0.5, 0.5],
    lastMirrorEntry: null,
    completed: false,
  };
}

const appState = {
  lang: "en",
  activeTab: "oracle",
  oracleStage: "hero",
  fortunesData: null,
  petsData: null,
  benchmarksData: null,
  manifestData: null,
  engineMode: "loading",
  cacheStatus: null,
  offlineNotified: false,
  quiz: createQuizSessionState(20),
  currentMbti: null,
  currentAxes4d: [0, 0, 0, 0],
  fortuneOffset: 0,
  lastMatches: [],
  lastMatchLatencyMs: 0,
  lastMatchMode: "onnx-js-parity",
};

let sensoryCtrl = null;
let companionCtrl = null;
let runtimeCacheCtrl = null;
let insightsCtrl = null;
let companionCheerIdx = 0;

const $ = (id) => document.getElementById(id);

function ui(key, vars = null) {
  let text = getSafeUiText(appState.lang, key, key);
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      text = text.replaceAll(`{${k}}`, String(v));
    }
  }
  return text;
}

function notifyToast(message) {
  showToast($("toast-region"), message, 2800);
}

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

function mbtiToRepresentativeAxes(code) {
  return [
    code[0] === "E" ? 0.6 : -0.6,
    code[1] === "S" ? 0.6 : -0.6,
    code[2] === "T" ? 0.6 : -0.6,
    code[3] === "J" ? 0.6 : -0.6,
  ];
}

function formatModeLabel(mode) {
  if (appState.lang === "ko") return "기기 내 바로 추천";
  if (appState.lang === "ms") return "Padanan Terus Peranti";
  return "Instant On-Device Match";
}

function getQuizQuestions() {
  return appState.fortunesData?.quiz_questions || [];
}

function getLifestyleQuestions() {
  return appState.fortunesData?.lifestyle_questions || [];
}

function mountAnimalPortrait(container, code, typeData, { size = 160, eager = false } = {}) {
  const td = typeData || appState.fortunesData?.types?.[code];
  const title = pickLocalized(td?.title, appState.lang, code);
  const animal = pickLocalized(td?.animal_name, appState.lang, "");
  const alt = animal ? `${code} ${animal} — ${title}` : `${code} ${title}`;
  const imagePath = td?.image_path || `./assets/mbti/${code}.jpg`;
  return mountPortrait(container, code, { size, eager, alt, imagePath });
}

/* ==================== URL Deep-Linking & Sharing ==================== */
const LANG_STORAGE_KEY = "pet_mbti_lang";

function detectInitialLanguage(queryLang) {
  if (queryLang && SUPPORTED_LANGS.includes(queryLang)) {
    try { window.localStorage?.setItem(LANG_STORAGE_KEY, queryLang); } catch (_e) {}
    return queryLang;
  }
  try {
    const saved = window.localStorage?.getItem(LANG_STORAGE_KEY);
    if (saved && SUPPORTED_LANGS.includes(saved)) return saved;
  } catch (_e) {}
  const nav = (typeof navigator !== "undefined" ? String(navigator.language || "") : "").toLowerCase();
  if (nav.startsWith("ko")) return "ko";
  if (nav.startsWith("ms")) return "ms";
  return "en";
}

function parseAxesParam(raw) {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!/^\d{1,3},\d{1,3},\d{1,3},\d{1,3}$/.test(trimmed)) return null;
  const pcts = trimmed.split(",").map(Number);
  if (pcts.some((v) => !Number.isInteger(v) || v < 0 || v > 100)) return null;
  return pcts.map((v) => Math.max(-1, Math.min(1, (v / 50) - 1)));
}

function parseRouteFromLocation() {
  const params = new URLSearchParams(window.location.search);
  const rawLang = (params.get("lang") || "").toLowerCase();
  const lang = SUPPORTED_LANGS.includes(rawLang) ? rawLang : null;

  const rawType = (params.get("type") || "").toUpperCase().trim();
  const type = MBTI_ORDER.includes(rawType) ? rawType : null;

  const rawHash = (window.location.hash || "").replace(/^#/, "").toLowerCase().trim();
  const rawTab = (params.get("tab") || "").toLowerCase().trim();
  const tab = VALID_TABS.includes(rawHash)
    ? rawHash
    : VALID_TABS.includes(rawTab)
    ? rawTab
    : "oracle";

  const axes4d = parseAxesParam(params.get("axes"));
  return { lang, type, tab, axes4d };
}

function buildShareUrl({ includeType = true, includeAxes = false } = {}) {
  const url = new URL(window.location.href);
  const params = new URLSearchParams();
  if (includeType && appState.oracleStage === "result" && appState.currentMbti) {
    params.set("type", appState.currentMbti);
    if (includeAxes && Array.isArray(appState.currentAxes4d) && appState.currentAxes4d.length === 4) {
      const pcts = appState.currentAxes4d.map((v) =>
        Math.max(0, Math.min(100, Math.round(((Number(v) + 1) / 2) * 100)))
      );
      params.set("axes", pcts.join(","));
    }
  }
  if (appState.lang !== "en" || params.has("type") || url.searchParams.has("lang")) {
    params.set("lang", appState.lang);
  }
  const qs = params.toString();
  url.search = qs ? `?${qs}` : "";
  url.hash = `#${appState.activeTab}`;
  return url;
}

function syncUrlState() {
  try {
    const nextUrl = buildShareUrl({ includeAxes: Boolean(appState.quiz.completed || appState.hasCustomAxes) });
    const target = `${nextUrl.pathname}${nextUrl.search}${nextUrl.hash}`;
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (target !== current) {
      window.history.replaceState(null, "", target);
    }
  } catch (_err) {
    // Ignore history API restrictions on non-standard origins
  }
}

async function copyShareLink({ includeAxes = false } = {}) {
  if (!appState.currentMbti) return;
  const shareUrl = buildShareUrl({ includeType: true, includeAxes });
  shareUrl.searchParams.set("type", appState.currentMbti);
  shareUrl.searchParams.set("lang", appState.lang);
  shareUrl.hash = "#oracle";
  const href = shareUrl.toString();

  let copied = false;
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      await navigator.clipboard.writeText(href);
      copied = true;
    }
  } catch (_err) {
    copied = false;
  }

  if (!copied) {
    try {
      const ta = el("textarea", {
        className: "sr-only",
        attrs: { "aria-hidden": "true", readonly: "" },
      });
      ta.value = href;
      document.body.appendChild(ta);
      ta.select();
      copied = document.execCommand("copy");
      document.body.removeChild(ta);
    } catch (_err) {
      copied = false;
    }
  }

  const code = appState.currentMbti;
  notifyToast(copied ? ui("share_copied", { code }) : ui("share_fallback", { url: href }));
}

/* ==================== Static I18N & Header Status Pills ==================== */
function applyStaticI18n() {
  document.documentElement.lang = appState.lang;
  document.title = ui("doc_title");
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    const translated = getSafeUiText(appState.lang, node.getAttribute("data-i18n"), "");
    if (translated) node.textContent = translated;
  });
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    const isActive = btn.dataset.lang === appState.lang;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-pressed", String(isActive));
  });
}

function updateGlobalEnginePill() {
  const dot = $("global-engine-dot");
  const lbl = $("global-engine-label");
  if (!dot || !lbl) return;
  if (appState.engineMode === "onnx-wasm" || appState.engineMode === "onnx-js-parity") {
    dot.className = "status-dot ready";
    lbl.textContent =
      appState.lang === "ko"
        ? "기기 내 실행"
        : appState.lang === "ms"
        ? "Sedia di Peranti"
        : "Private on Device";
  } else {
    dot.className = "status-dot";
    lbl.textContent = ui("engine_loading");
  }
}

function updateOfflineCachePill(status) {
  if (!status) return;
  appState.cacheStatus = status;
  insightsCtrl?.updateRuntimeCacheStatus(status);

  const pill = $("offline-cache-pill");
  const dot = $("offline-cache-dot");
  const lbl = $("offline-cache-label");
  if (!pill || !dot || !lbl) return;

  if (status.state === "direct") {
    pill.classList.add("hidden");
    return;
  }

  pill.classList.remove("hidden", "is-cached", "is-offline");
  const msMap = {
    "offline-ready": "Sedia Luar Talian",
    offline: status.offlineReady ? "Luar Talian (Cache)" : "Luar Talian",
    caching: "Menyimpan Cache…",
  };
  const labelText =
    appState.lang === "ko"
      ? status.labelKo
      : appState.lang === "ms"
      ? msMap[status.state] || status.labelEn
      : status.labelEn;
  lbl.textContent = labelText;
  pill.title = `${labelText} (${status.cachedEntries || 0} cached)`;

  if (status.state === "offline-ready") {
    pill.classList.add("is-cached");
    dot.className = "status-dot ready";
    if (!appState.offlineNotified && status.cachedEntries > 0) {
      appState.offlineNotified = true;
      notifyToast(ui("offline_ready_toast"));
    }
  } else if (status.state === "offline") {
    pill.classList.add("is-offline");
    dot.className = "status-dot fallback";
  } else {
    dot.className = "status-dot";
  }
}

/* ==================== WAI-ARIA Tab Switching & Sensory Controls ==================== */
function switchTab(tabName, { focusTab = false, syncUrl = true, sound = false } = {}) {
  if (!VALID_TABS.includes(tabName)) return;
  if (sound && tabName !== appState.activeTab) {
    sensoryCtrl?.playTabSwitch();
  }
  appState.activeTab = tabName;

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    const isActive = btn.dataset.tab === tabName;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-selected", String(isActive));
    btn.tabIndex = isActive ? 0 : -1;
    if (isActive && focusTab) btn.focus();
  });

  document.querySelectorAll(".tab-panel").forEach((panel) => {
    const isActive = panel.id === `panel-${tabName}`;
    panel.classList.toggle("active", isActive);
    panel.hidden = !isActive;
  });

  companionCtrl?.sync();
  if (syncUrl) syncUrlState();
}

function updateSensoryButtons(state) {
  const s =
    state ||
    (sensoryCtrl && {
      sfxEnabled: sensoryCtrl.isSfxEnabled(),
      vfxEnabled: sensoryCtrl.isVfxEnabled(),
    });
  if (!s) return;
  const sfxBtn = $("btn-toggle-sfx");
  const vfxBtn = $("btn-toggle-vfx");
  if (sfxBtn) {
    sfxBtn.classList.toggle("active", s.sfxEnabled);
    sfxBtn.setAttribute("aria-pressed", String(s.sfxEnabled));
    $("label-toggle-sfx").textContent = ui(s.sfxEnabled ? "sfx_on" : "sfx_off");
  }
  if (vfxBtn) {
    vfxBtn.classList.toggle("active", s.vfxEnabled);
    vfxBtn.setAttribute("aria-pressed", String(s.vfxEnabled));
    $("label-toggle-vfx").textContent = ui(s.vfxEnabled ? "vfx_on" : "vfx_off");
  }
}

/* ==================== Hero Showcase & 16-Animal Quick Picker ==================== */
function renderHeroShowcase() {
  const wrap = $("hero-avatar-showcase");
  if (!wrap || !appState.fortunesData) return;

  const tiles = HERO_SHOWCASE_TYPES.map((code) => {
    const td = appState.fortunesData.types[code];
    const title = pickLocalized(td.title, appState.lang, code);
    const frame = el("div", {
      className: "hero-mini-portrait",
      style: {
        backgroundColor: td.bg_tint_hex || "#faf8f5",
        borderColor: td.accent_hex || "#e5e0d8",
      },
    });
    mountAnimalPortrait(frame, code, td, { size: 96, eager: true });

    return el(
      "button",
      {
        type: "button",
        className: "hero-mini-tile",
        dataset: { jumpMbti: code },
        attrs: { "aria-label": `${code} ${title}` },
        on: { click: () => openQuickMbtiResult(code, { sound: true }) },
      },
      [
        frame,
        el("span", { className: "hero-mini-code", text: code }),
        el("span", { className: "hero-mini-label", text: title }),
      ]
    );
  });

  wrap.replaceChildren(...tiles);
}

function renderQuickMbtiGrid() {
  const grid = $("quick-mbti-grid");
  const select = $("result-mbti-select");
  if (!grid || !select || !appState.fortunesData) return;

  const buttons = MBTI_ORDER.map((code) => {
    const td = appState.fortunesData.types[code];
    const title = pickLocalized(td.title, appState.lang, code);
    const thumb = el("div", {
      className: "archetype-picker-thumb",
      style: { backgroundColor: td.bg_tint_hex || "#faf8f5" },
    });
    mountAnimalPortrait(thumb, code, td, { size: 46, eager: false });

    return el(
      "button",
      {
        type: "button",
        className: "archetype-picker-btn",
        dataset: { mbti: code },
        on: { click: () => openQuickMbtiResult(code, { sound: true }) },
      },
      [
        thumb,
        el("span", { className: "archetype-picker-meta" }, [
          el("span", { className: "archetype-picker-code", text: code }),
          el("span", { className: "archetype-picker-title", text: title }),
        ]),
      ]
    );
  });
  grid.replaceChildren(...buttons);

  const options = MBTI_ORDER.map((code) => {
    const td = appState.fortunesData.types[code];
    return el("option", {
      value: code,
      text: `${code} — ${pickLocalized(td.title, appState.lang, code)}`,
    });
  });
  select.replaceChildren(...options);
  if (appState.currentMbti) {
    select.value = appState.currentMbti;
  }
}

function showOracleStage(stage, { syncUrl = true } = {}) {
  appState.oracleStage = stage;
  $("oracle-hero").classList.toggle("hidden", stage !== "hero");
  $("oracle-quiz").classList.toggle("hidden", stage !== "quiz");
  $("oracle-result").classList.toggle("hidden", stage !== "result");
  companionCtrl?.sync();
  if (syncUrl) syncUrlState();
}

/* ==================== Seamless 40+3 Quiz Flow ==================== */
function startQuiz({ announceReset = false } = {}) {
  const quizLen = getQuizQuestions().length || 20;
  appState.quiz = createQuizSessionState(quizLen);
  showOracleStage("quiz");
  renderQuizStep();
  if (announceReset) {
    notifyToast(ui("quiz_reset_toast"));
  }
}

function stepQuizBack() {
  if (appState.quiz.step <= 0) return;
  appState.quiz.step -= 1;
  const quizQuestions = getQuizQuestions();
  const prevIdx = appState.quiz.step - 1;
  if (prevIdx >= 0 && prevIdx < quizQuestions.length && appState.quiz.answers[prevIdx] !== null) {
    const pq = quizQuestions[prevIdx];
    const pOpt = pq.options[appState.quiz.answers[prevIdx]];
    appState.quiz.lastMirrorEntry = pOpt
      ? { q: pq, polarity: pOpt.score * pq.direction >= 0 ? "pos" : "neg" }
      : null;
  } else {
    appState.quiz.lastMirrorEntry = null;
  }
  renderQuizStep();
}

let lastQuizActionTs = 0;

function selectQuizOptionByIndex(optIdx) {
  if (appState.oracleStage !== "quiz" || appState.quiz.completed) return;
  const nowTs = performance.now();
  if (nowTs - lastQuizActionTs < 110) return;
  lastQuizActionTs = nowTs;
  const quizQuestions = getQuizQuestions();
  const lifeQuestions = getLifestyleQuestions();
  const quizLen = quizQuestions.length;
  const totalSteps = quizLen + lifeQuestions.length;
  const step = appState.quiz.step;

  if (step < quizLen) {
    const q = quizQuestions[step];
    if (!q || optIdx < 0 || optIdx >= q.options.length) return;
    sensoryCtrl?.playChoice(optIdx);
    const opt = q.options[optIdx];
    appState.quiz.lastMirrorEntry = {
      q,
      polarity: opt.score * q.direction >= 0 ? "pos" : "neg",
    };
    appState.quiz.answers[step] = optIdx;
    appState.quiz.step += 1;
    renderQuizStep();
    return;
  }

  const lIdx = step - quizLen;
  const lq = lifeQuestions[lIdx];
  if (!lq || optIdx < 0 || optIdx >= lq.options.length) return;
  sensoryCtrl?.playChoice(optIdx);
  appState.quiz.lifestyleAnswers[lIdx] = Number(lq.options[optIdx].value);

  if (step < totalSteps - 1) {
    appState.quiz.step += 1;
    renderQuizStep();
  } else {
    finishQuiz();
  }
}

function updateQuizHeaderProgress(step, totalSteps) {
  const pct = Math.round(((step + 1) / totalSteps) * 100);
  const estSec = Math.max(3, Math.round((totalSteps - step) * 1.8));
  $("quiz-counter").textContent = `${step + 1} / ${totalSteps}`;
  const etaEl = $("quiz-eta");
  if (etaEl) etaEl.textContent = `${ui("quiz_eta_prefix")}${estSec}${ui("quiz_eta_suffix")}`;
  $("quiz-progress-fill").style.width = `${pct}%`;
  $("quiz-progress-bar").setAttribute("aria-valuenow", String(pct));
  $("btn-quiz-back").disabled = step === 0;

  const quizCard = document.querySelector(".quiz-card");
  if (quizCard) {
    quizCard.classList.remove("quiz-step-anim");
    void quizCard.offsetWidth;
    quizCard.classList.add("quiz-step-anim");
  }
}

function renderMirrorNote() {
  const mirrorToast = $("quiz-mirror-toast");
  const mirrorKicker = $("quiz-mirror-kicker");
  const mirrorText = $("quiz-mirror-text");
  if (!mirrorToast || !mirrorKicker || !mirrorText) return;

  const entry = appState.quiz.lastMirrorEntry;
  const msg = entry ? pickLocalized(entry.q?.mirror_feedback?.[entry.polarity], appState.lang) : "";
  if (!msg) {
    mirrorToast.classList.add("hidden");
    return;
  }

  mirrorKicker.textContent = ui("mirror_kicker");
  mirrorText.textContent = msg;
  mirrorToast.classList.remove("hidden", "mirror-pop");
  void mirrorToast.offsetWidth;
  mirrorToast.classList.add("mirror-pop");
}

function createQuizOptionButton(opt, idx, active) {
  return el(
    "button",
    {
      type: "button",
      className: `quiz-option-btn${active ? " selected" : ""}`,
      dataset: { optIdx: idx },
      attrs: { "aria-pressed": String(active) },
      on: { click: () => selectQuizOptionByIndex(idx) },
    },
    [
      el("span", { className: "quiz-keycap", text: String(idx + 1) }),
      el("span", { text: pickLocalized(opt.label, appState.lang) }),
      active ? el("span", { className: "quiz-check-mark", text: "✓" }) : null,
    ]
  );
}

function renderQuizStep() {
  if (!appState.fortunesData) return;
  const quizQuestions = getQuizQuestions();
  const lifeQuestions = getLifestyleQuestions();
  const quizLen = quizQuestions.length;
  const lifeLen = lifeQuestions.length;
  const step = appState.quiz.step;

  updateQuizHeaderProgress(step, quizLen + lifeLen);
  renderMirrorNote();

  const phaseEl = $("quiz-phase-label");
  const qTextEl = $("quiz-question-text");
  const optListEl = $("quiz-options-list");

  if (step < quizLen) {
    const q = quizQuestions[step];
    phaseEl.textContent = `${ui("quiz_part1")} ${step + 1}/${quizLen} (${q.axis})`;
    qTextEl.textContent = pickLocalized(q.text, appState.lang);
    const currentChoice = appState.quiz.answers[step];
    optListEl.replaceChildren(
      ...q.options.map((opt, idx) => createQuizOptionButton(opt, idx, currentChoice === idx))
    );
    return;
  }

  const lIdx = step - quizLen;
  const lq = lifeQuestions[lIdx];
  phaseEl.textContent = `${ui("quiz_part2")} ${lIdx + 1}/${lifeLen}`;
  qTextEl.textContent = pickLocalized(lq.text, appState.lang);
  const currentVal = appState.quiz.lifestyleAnswers[lIdx];
  optListEl.replaceChildren(
    ...lq.options.map((opt, idx) => createQuizOptionButton(opt, idx, currentVal === opt.value))
  );
}

function finishQuiz() {
  const questions = getQuizQuestions();
  const sums = { EI: 0, SN: 0, TF: 0, JP: 0 };
  const axisMaxAbs = { EI: 0, SN: 0, TF: 0, JP: 0 };

  questions.forEach((q, idx) => {
    const opt = q.options[appState.quiz.answers[idx] ?? 0];
    const weight = typeof q.axis_priority === "number" ? q.axis_priority : 1.0;
    sums[q.axis] += opt.score * q.direction * weight;
    axisMaxAbs[q.axis] += Math.max(...q.options.map((o) => Math.abs(o.score))) * weight;
  });

  const axes4d = AXIS_KEYS.map((key) =>
    Math.max(-1, Math.min(1, sums[key] / (axisMaxAbs[key] || 10)))
  );
  const code =
    (axes4d[0] >= 0 ? "E" : "I") +
    (axes4d[1] >= 0 ? "S" : "N") +
    (axes4d[2] >= 0 ? "T" : "F") +
    (axes4d[3] >= 0 ? "J" : "P");

  appState.quiz.completed = true;
  appState.currentMbti = code;
  appState.currentAxes4d = axes4d;
  appState.fortuneOffset = 0;

  showOracleStage("result");
  renderOracleResult();
  computeAndRenderShelterMatches();
  scrollToResultTop();
  sensoryCtrl?.playReveal();
  sensoryCtrl?.burstCelebrate();
}

function scrollToResultTop() {
  const card = $("oracle-result");
  if (!card) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  card.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
}

function openQuickMbtiResult(code, { syncUrl = true, scroll = false, sound = false, axes4d = null, preserveLifestyle = false } = {}) {
  const prevLifestyle = preserveLifestyle ? [...(appState.quiz.lifestyleAnswers || [0.5, 0.5, 0.5])] : [0.5, 0.5, 0.5];
  appState.quiz = createQuizSessionState(getQuizQuestions().length || 40);
  appState.quiz.lifestyleAnswers = prevLifestyle;
  appState.currentMbti = code;
  appState.hasCustomAxes = Boolean(axes4d);
  appState.currentAxes4d = axes4d || mbtiToRepresentativeAxes(code);
  appState.fortuneOffset = 0;

  showOracleStage("result", { syncUrl });
  renderOracleResult();
  computeAndRenderShelterMatches();
  if (scroll) scrollToResultTop();
  if (sound) sensoryCtrl?.playChoice(1);
}

/* ==================== Result Rendering (Decomposed Helpers) ==================== */
function getActiveFortune(mbtiCode) {
  const td = appState.fortunesData.types[mbtiCode];
  const dateStr = formatDateIso();
  const baseIdx = hashSeed(`${dateStr}|${mbtiCode}`) % td.fortunes.length;
  const idx = (baseIdx + appState.fortuneOffset) % td.fortunes.length;
  return { fortune: td.fortunes[idx], dateStr };
}

function renderResultHeader(code, td, dateStr, accent) {
  const lang = appState.lang;
  $("result-mbti-select").value = code;

  const avatarWrap = $("result-avatar-wrap");
  avatarWrap.style.borderColor = accent;
  avatarWrap.style.backgroundColor = td.bg_tint_hex || "#faf8f5";
  mountAnimalPortrait(avatarWrap, code, td, { size: 240, eager: true });

  const codeEl = $("result-mbti-code");
  codeEl.textContent = code;
  codeEl.style.backgroundColor = accent;
  $("result-animal-name").textContent = pickLocalized(td.animal_name, lang);
  $("result-date-badge").textContent = dateStr;
  $("result-archetype-title").textContent = pickLocalized(td.title, lang);
  $("result-tagline").textContent = pickLocalized(td.tagline, lang);

  const traitsList = td.traits?.[lang] || td.traits?.en || [];
  $("result-traits").replaceChildren(
    ...traitsList.map((trait) => el("span", { className: "trait-chip", text: `#${trait}` }))
  );

  const axisNodes = AXIS_KEYS.map((key, idx) => {
    const lbls = MBTI_AXIS_LABELS[key];
    const posLbl = pickLocalized(lbls.pos, lang);
    const negLbl = pickLocalized(lbls.neg, lang);
    const posPct = Math.round(((appState.currentAxes4d[idx] + 1) / 2) * 100);
    const negPct = 100 - posPct;
    const isBalanced = posPct >= 45 && posPct <= 55;
    const posWins = posPct >= 50;
    const labelChildren = [
      el("span", {}, !isBalanced && posWins ? [el("strong", { text: `${posLbl} ${posPct}%` })] : [`${posLbl} ${posPct}%`]),
    ];
    if (isBalanced) {
      labelChildren.push(el("span", { className: "axis-balanced-badge", text: ui("axis_balanced_badge") }));
    }
    labelChildren.push(
      el("span", {}, !isBalanced && !posWins ? [el("strong", { text: `${negLbl} ${negPct}%` })] : [`${negLbl} ${negPct}%`])
    );
    return el("div", { className: `axis-row${isBalanced ? " axis-row-balanced" : ""}` }, [
      el("div", { className: "axis-labels" }, labelChildren),
      el("div", { className: "axis-track" }, [
        el("div", {
          className: `axis-fill ${posWins ? "axis-fill-left" : "axis-fill-right"}`,
          style: { width: `${posWins ? posPct : negPct}%`, backgroundColor: accent },
        }),
      ]),
    ]);
  });
  $("result-axes-bars").replaceChildren(...axisNodes);
}

function renderResultStrengths(td, lang, accent) {
  const sqBox = $("result-share-quote");
  const sqTxt = pickLocalized(td.share_quote, lang);
  sqBox?.classList.toggle("hidden", !sqTxt);
  if (sqTxt) $("result-share-quote-text").textContent = `“${sqTxt}”`;

  const recBox = $("result-recognition-box");
  const recTxt = pickLocalized(td.recognition_praise, lang);
  recBox?.classList.toggle("hidden", !recTxt);
  if (recTxt) $("result-recognition-text").textContent = recTxt;

  const tempSec = $("result-temperament-section");
  const tempTxt = pickLocalized(td.temperament_profile, lang);
  tempSec?.classList.toggle("hidden", !tempTxt);
  if (tempTxt) $("result-temperament-profile").textContent = tempTxt;

  const factPanel = $("result-fact-panel");
  const facts = td.fact_checks?.[lang] || td.fact_checks?.en || [];
  const charm = pickLocalized(td.charm_point, lang);
  const caution = pickLocalized(td.caution_tip, lang);
  if (facts.length === 0 && !charm && !caution) {
    factPanel.classList.add("hidden");
    return;
  }

  factPanel.classList.remove("hidden");
  $("result-fact-checks").replaceChildren(
    ...facts.map((line, i) =>
      el("li", { className: "fact-check-item" }, [
        el("span", { className: "fact-num", text: String(i + 1), style: { backgroundColor: accent } }),
        el("span", { text: line }),
      ])
    )
  );
  $("result-charm-point").textContent = charm;
  $("result-caution-tip").textContent = caution;
}

function renderResultLifestyleInsights(td) {
  const lifeSec = $("result-life-insights-section");
  const li = td.life_insights;
  if (!lifeSec || !li) {
    lifeSec?.classList.add("hidden");
    return;
  }

  const domains = [
    { k: "work_style", labelKey: "insight_work" },
    { k: "relationship_style", labelKey: "insight_relationship" },
    { k: "healing_ritual", labelKey: "insight_healing" },
  ].filter((d) => pickLocalized(li[d.k], appState.lang));

  lifeSec.classList.toggle("hidden", domains.length === 0);
  if (domains.length === 0) return;

  $("result-life-insights").replaceChildren(
    ...domains.map((d) =>
      el("div", { className: "life-insight-card" }, [
        el("span", { className: "life-insight-label", text: ui(d.labelKey) }),
        el("p", { className: "life-insight-text", text: pickLocalized(li[d.k], appState.lang) }),
      ])
    )
  );
}

function renderResultFortunes(fortune) {
  const lang = appState.lang;
  $("result-fortune-headline").textContent = pickLocalized(fortune.headline, lang);
  $("result-fortune-reading").textContent = pickLocalized(fortune.reading, lang);
  $("result-lucky-action").textContent = pickLocalized(fortune.lucky_action, lang);
  $("result-lucky-item").textContent = pickLocalized(fortune.lucky_item, lang);
}

function renderResultCompatibility(td) {
  const lang = appState.lang;
  const compatTd = appState.fortunesData.types[td.compatible_type];
  const rivalTd = appState.fortunesData.types[td.rival_type];
  mountAnimalPortrait($("result-compat-avatar"), td.compatible_type, compatTd, { size: 56 });
  mountAnimalPortrait($("result-rival-avatar"), td.rival_type, rivalTd, { size: 56 });
  $("result-compat-code").textContent = td.compatible_type;
  $("result-compat-name").textContent = pickLocalized(compatTd.title, lang);
  $("result-rival-code").textContent = td.rival_type;
  $("result-rival-name").textContent = pickLocalized(rivalTd.title, lang);
  $("result-compat-note").textContent = pickLocalized(td.compatibility_note, lang);
}

function renderOracleResult() {
  const code = appState.currentMbti;
  if (!code || !appState.fortunesData) return;
  const td = appState.fortunesData.types[code];
  const { fortune, dateStr } = getActiveFortune(code);
  const accent = td.accent_hex || "#2563eb";

  renderResultHeader(code, td, dateStr, accent);
  renderResultStrengths(td, appState.lang, accent);
  renderResultLifestyleInsights(td);
  renderResultFortunes(fortune);
  renderResultCompatibility(td);
  renderLifestyleBar();
}

/* ==================== Live Browser ONNX Shelter Matching ==================== */
function renderLifestyleBar() {
  const bar = $("result-lifestyle-bar");
  if (!bar || !appState.fortunesData) return;
  const lqs = getLifestyleQuestions();
  const shortKeys = ["lifestyle_living_space", "lifestyle_activity_pace", "lifestyle_household"];

  const controls = lqs.map((lq, i) => {
    const sel = el(
      "select",
      {
        id: `ls-select-${i}`,
        dataset: { lsIdx: i },
        on: {
          change: (e) => {
            appState.quiz.lifestyleAnswers[i] = Number(e.target.value);
            computeAndRenderShelterMatches();
          },
        },
      },
      lq.options.map((opt) =>
        el("option", {
          value: opt.value,
          selected: Number(appState.quiz.lifestyleAnswers[i]) === Number(opt.value),
          text: pickLocalized(opt.label, appState.lang),
        })
      )
    );
    return el("div", { className: "lifestyle-control" }, [
      el("label", { htmlFor: `ls-select-${i}` }, [el("span", { text: ui(shortKeys[i]) })]),
      sel,
    ]);
  });

  bar.replaceChildren(...controls);
}

function buildExplainableMatchReason(pet, userMbti) {
  const sharedAxes = [];
  for (let i = 0; i < 4; i++) {
    if (pet.mbti[i] === userMbti[i]) sharedAxes.push(pet.mbti[i]);
  }
  const cueKey = pet.adopter_cues?.[0] || null;
  const cueText = cueKey && CUE_LABELS[cueKey] ? pickLocalized(CUE_LABELS[cueKey], appState.lang) : "";
  const axisPart =
    sharedAxes.length === 4
      ? ui("match_exact_4", { mbti: userMbti })
      : sharedAxes.length >= 2
      ? ui("match_shared_axes", { axes: sharedAxes.join("·") })
      : ui("match_comp_balance", { mbti: pet.mbti });
  const cuePart = cueText ? ` · ${ui("match_fits_cue", { cue: cueText })}` : "";
  const tierPart =
    pet.tier === "T1_Urgent_Medical"
      ? ` · ${ui("match_t1_spotlight")}`
      : pet.tier === "T2_LongStay_Risk"
      ? ` · ${ui("match_t2_boost")}`
      : "";
  return `${axisPart}${cuePart}${tierPart}`;
}

async function computeAndRenderShelterMatches() {
  if (!appState.petsData || !appState.currentMbti) return;
  const pets = appState.petsData.pets;
  const { scores, latencyMs, mode } = await runPetMatcherBatch(
    appState.currentAxes4d,
    appState.quiz.lifestyleAnswers,
    pets
  );

  appState.lastMatchLatencyMs = latencyMs;
  appState.lastMatchMode = mode;

  const tierBoosts = {
    T1_Urgent_Medical: 0.14,
    T2_LongStay_Risk: 0.12,
    T3_Growth_Boost: 0.03,
  };
  const scored = pets
    .map((pet, idx) => {
      const s = scores[idx];
      const composite =
        s.matchScore +
        (tierBoosts[pet.tier] || 0) +
        (pet.mbti === appState.currentMbti ? 0.07 : 0);
      return { pet, matchScore: s.matchScore, longstayRisk: s.longstayRisk, composite };
    })
    .sort((a, b) => b.composite - a.composite);

  const selected = [];
  const usedIds = new Set();
  const pickBest = (predicate) => {
    const found = scored.find((item) => !usedIds.has(item.pet.id) && predicate(item));
    if (found) {
      usedIds.add(found.pet.id);
      selected.push(found);
    }
  };

  pickBest((it) => it.pet.mbti === appState.currentMbti);
  if (!selected.some((it) => it.pet.tier === "T1_Urgent_Medical")) {
    pickBest((it) => it.pet.tier === "T1_Urgent_Medical");
  }
  if (!selected.some((it) => it.pet.tier === "T2_LongStay_Risk")) {
    pickBest((it) => it.pet.tier === "T2_LongStay_Risk");
  }
  while (selected.length < 4 && usedIds.size < scored.length) {
    pickBest(() => true);
  }

  selected.sort((a, b) => b.composite - a.composite);
  appState.lastMatches = selected;
  renderShelterMatchesCards();
}

function renderShelterMatchesCards() {
  const pill = $("matcher-latency-pill");
  if (pill) {
    pill.textContent = `${formatModeLabel(appState.lastMatchMode)} · ${appState.petsData.total_profiles} ${ui("profiles_unit")}`;
    pill.title = `${appState.lastMatchMode} · ${appState.lastMatchLatencyMs.toFixed(2)} ms`;
  }

  const grid = $("shelter-matches-grid");
  if (!grid) return;

  const cards = appState.lastMatches.map(({ pet, matchScore, longstayRisk }) => {
    const tierShort = pet.tier.split("_")[0];
    const tierLabel = TIER_LABELS[pet.tier] ? pickLocalized(TIER_LABELS[pet.tier], appState.lang) : pet.tier;
    const isPriority = tierShort === "T1" || tierShort === "T2";
    const medallion = el("div", { className: "pet-medallion" });
    mountSafeSvg(medallion, renderPetSpeciesSvg(pet.species, pet.color, pet.mbti, 72));

    return el("article", { className: `pet-card${isPriority ? " tier-highlight" : ""}` }, [
      el("div", { className: "pet-card-top" }, [
        medallion,
        el("div", { className: "pet-header-info" }, [
          el("div", { className: "pet-name-row" }, [
            el("h3", { className: "pet-name", text: pet.display_name }),
            el("span", { className: "pet-mbti-pill", text: pet.mbti }),
          ]),
          el("span", { className: `tier-badge tier-${tierShort}`, text: tierLabel }),
          el("div", {
            className: "pet-meta-line",
            text: `${ui(pet.species === "cat" ? "species_cat" : "species_dog")} · ${pet.breed} · ${pet.age_months} ${ui("age_mo_unit")} · ${pet.state}`,
          }),
        ]),
      ]),
      el("div", { className: "pet-scores-row" }, [
        el("div", { className: "pet-score-box" }, [
          el("span", { text: ui("onnx_match_label") }),
          el("strong", { text: `${Math.round(matchScore * 100)}%` }),
        ]),
        el("div", { className: "pet-score-box" }, [
          el("span", { text: ui("care_priority_label") }),
          el("strong", { text: `${Math.round(longstayRisk * 100)}%` }),
        ]),
      ]),
      el("p", { className: "pet-reason", text: buildExplainableMatchReason(pet, appState.currentMbti) }),
      el("p", { className: "pet-bio", text: pet.summary_en || "" }),
      el("div", { className: "pet-card-footer" }, [
        el("span", {
          className: "pet-health-tags",
          text: `${ui("health_label")}: ${pet.health_status} · ${ui("photos_label")}: ${pet.photo_amt}`,
        }),
      ]),
    ]);
  });

  grid.replaceChildren(...cards);
}

/* ==================== Language Switch & Event Binding ==================== */
function setLanguage(lang, { syncUrl = true } = {}) {
  if (!SUPPORTED_LANGS.includes(lang)) return;
  appState.lang = lang;
  applyStaticI18n();
  updateGlobalEnginePill();
  updateSensoryButtons();
  if (appState.cacheStatus) updateOfflineCachePill(appState.cacheStatus);
  renderHeroShowcase();
  renderQuickMbtiGrid();
  if (!$("oracle-quiz").classList.contains("hidden")) renderQuizStep();
  if (!$("oracle-result").classList.contains("hidden")) {
    renderOracleResult();
    renderShelterMatchesCards();
  }
  insightsCtrl?.refreshLanguage();
  if (syncUrl) syncUrlState();
}

function bindHeaderEvents() {
  const tabButtons = Array.from(document.querySelectorAll(".tab-btn"));
  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab, { sound: true }));
  });

  document.querySelector(".tab-nav")?.addEventListener("keydown", (e) => {
    const idx = tabButtons.indexOf(document.activeElement);
    if (idx === -1) return;
    let nextIdx = null;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabButtons.length;
    else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabButtons.length) % tabButtons.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = tabButtons.length - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      switchTab(tabButtons[nextIdx].dataset.tab, { focusTab: true, sound: true });
    }
  });

  window.addEventListener("hashchange", () => {
    const { tab } = parseRouteFromLocation();
    if (tab !== appState.activeTab) switchTab(tab, { syncUrl: false });
  });

  $("brand-home").addEventListener("click", () => {
    switchTab("oracle", { syncUrl: false });
    showOracleStage("hero", { syncUrl: true });
  });

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      sensoryCtrl?.playChoice(2);
      setLanguage(btn.dataset.lang);
    });
  });

  $("btn-toggle-sfx")?.addEventListener("click", () => {
    if (!sensoryCtrl) return;
    if (sensoryCtrl.toggleSfx()) sensoryCtrl.playChoice(2);
  });
  $("btn-toggle-vfx")?.addEventListener("click", () => {
    if (!sensoryCtrl) return;
    sensoryCtrl.playChoice(sensoryCtrl.toggleVfx() ? 3 : 0);
  });
}

function bindQuizNavigationEvents() {
  window.addEventListener("keydown", (e) => {
    if (appState.activeTab !== "oracle" || appState.oracleStage !== "quiz") return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = document.activeElement?.tagName || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    if (e.repeat) return;
    if (e.key >= "1" && e.key <= "4") {
      e.preventDefault();
      selectQuizOptionByIndex(Number(e.key) - 1);
    } else if (e.key === "Backspace" && appState.quiz.step > 0) {
      e.preventDefault();
      sensoryCtrl?.playStepBack();
      stepQuizBack();
    }
  });

  $("btn-start-quiz").addEventListener("click", () => {
    sensoryCtrl?.playChoice(2);
    startQuiz();
  });
  $("btn-toggle-quick-mbti").addEventListener("click", () => {
    sensoryCtrl?.playChoice(1);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    $("quick-mbti-drawer").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  });
  $("btn-quiz-back").addEventListener("click", () => {
    if (appState.quiz.step > 0) {
      sensoryCtrl?.playStepBack();
      stepQuizBack();
    }
  });
  $("btn-quiz-cancel").addEventListener("click", () => {
    sensoryCtrl?.playStepBack();
    showOracleStage("hero");
  });
}

function bindResultActionEvents() {
  $("btn-retake-quiz").addEventListener("click", () => {
    sensoryCtrl?.playChoice(0);
    startQuiz({ announceReset: true });
  });
  $("result-mbti-select").addEventListener("change", (e) => {
    openQuickMbtiResult(e.target.value, { sound: true });
  });
  $("btn-copy-share-link").addEventListener("click", async () => {
    await copyShareLink({ includeAxes: false });
    sensoryCtrl?.playSuccess();
  });
  $("btn-copy-full-link")?.addEventListener("click", async () => {
    await copyShareLink({ includeAxes: true });
    sensoryCtrl?.playSuccess();
  });
  $("btn-export-story")?.addEventListener("click", async () => {
    if (!appState.currentMbti) return;
    const code = appState.currentMbti;
    const td = appState.fortunesData.types[code];
    const compatTd = appState.fortunesData.types[td.compatible_type];
    const rivalTd = appState.fortunesData.types[td.rival_type];
    const { fortune, dateStr } = getActiveFortune(code);
    await exportStoryCardPng({
      mbtiCode: code,
      typeData: td,
      fortune,
      axes4d: appState.currentAxes4d,
      dateStr,
      lang: appState.lang,
      compatTitle: pickLocalized(compatTd.title, appState.lang),
      rivalTitle: pickLocalized(rivalTd.title, appState.lang),
      compatTypeData: compatTd,
      rivalTypeData: rivalTd,
    });
    sensoryCtrl?.playSuccess();
    notifyToast(ui("story_saved", { code }));
  });
  $("btn-cycle-fortune").addEventListener("click", () => {
    const td = appState.fortunesData?.types?.[appState.currentMbti];
    const total = td?.fortunes?.length || 3;
    appState.fortuneOffset = (appState.fortuneOffset + 1) % total;
    renderOracleResult();
    const fp = $("result-fortune-panel");
    if (fp) {
      fp.classList.remove("fortune-glow");
      void fp.offsetWidth;
      fp.classList.add("fortune-glow");
    }
    sensoryCtrl?.playFortuneChime();
    sensoryCtrl?.burstCelebrate();
  });

  $("btn-export-report").addEventListener("click", async () => {
    if (!appState.currentMbti) return;
    const code = appState.currentMbti;
    const td = appState.fortunesData.types[code];
    const { fortune, dateStr } = getActiveFortune(code);
    await exportReportSheetPng({
      mbtiCode: code,
      typeData: td,
      fortune,
      axes4d: appState.currentAxes4d,
      dateStr,
      lang: appState.lang,
      compatTypeData: appState.fortunesData.types[td.compatible_type],
      rivalTypeData: appState.fortunesData.types[td.rival_type],
      topShelterPet: appState.lastMatches?.[0] || null,
      quizModeLabel: appState.quiz.completed
        ? ui("quiz_mode_full_label")
        : ui("quiz_mode_peek_label"),
    });
    sensoryCtrl?.playSuccess();
    notifyToast(ui("report_saved", { code }));
  });

  $("btn-export-png").addEventListener("click", async () => {
    if (!appState.currentMbti) return;
    const code = appState.currentMbti;
    const td = appState.fortunesData.types[code];
    const compatTd = appState.fortunesData.types[td.compatible_type];
    const rivalTd = appState.fortunesData.types[td.rival_type];
    const { fortune, dateStr } = getActiveFortune(code);
    await exportOracleCardPng({
      mbtiCode: code,
      typeData: td,
      fortune,
      axes4d: appState.currentAxes4d,
      dateStr,
      lang: appState.lang,
      compatTitle: pickLocalized(compatTd.title, appState.lang),
      rivalTitle: pickLocalized(rivalTd.title, appState.lang),
      compatTypeData: compatTd,
      rivalTypeData: rivalTd,
    });
    sensoryCtrl?.playSuccess();
    notifyToast(ui("card_saved", { code }));
  });
}

function bindLifestyleAndMatchEvents() {
  $("btn-compat-type").addEventListener("click", () => {
    const td = appState.fortunesData?.types?.[appState.currentMbti];
    if (td) openQuickMbtiResult(td.compatible_type, { scroll: true, sound: true, preserveLifestyle: true });
  });
  $("btn-rival-type").addEventListener("click", () => {
    const td = appState.fortunesData?.types?.[appState.currentMbti];
    if (td) openQuickMbtiResult(td.rival_type, { scroll: true, sound: true, preserveLifestyle: true });
  });
}

/* ==================== Bootstrap ==================== */
async function bootstrap() {
  const initialRoute = parseRouteFromLocation();
  appState.lang = detectInitialLanguage(initialRoute.lang);
  applyStaticI18n();

  sensoryCtrl = createSensoryController({
    canvas: $("ambient-vfx-canvas"),
    onStateChange: updateSensoryButtons,
  });
  companionCtrl = createQuizCompanion({
    containerEl: $("companion-layer"),
    buttonEl: $("quiz-companion-pet"),
    bubbleEl: $("companion-bubble"),
    sensory: sensoryCtrl,
    getCheerText: () => {
      const pool =
        appState.fortunesData?.companion_cheers?.[appState.lang] ||
        COMPANION_CHEERS[appState.lang] ||
        COMPANION_CHEERS.en;
      const msg = pool[companionCheerIdx % pool.length];
      companionCheerIdx += 1;
      return msg;
    },
    isQuizActive: () => appState.activeTab === "oracle" && appState.oracleStage === "quiz",
  });
  updateSensoryButtons();

  runtimeCacheCtrl = createRuntimeCacheController({
    onStatus: (status) => updateOfflineCachePill(status),
  });
  insightsCtrl = createInsightsPanelController({
    getLang: () => appState.lang,
    getText: ui,
    getBenchmarks: () => appState.benchmarksData,
    getManifest: () => appState.manifestData,
    runtimeCache: runtimeCacheCtrl,
  });

  bindHeaderEvents();
  bindQuizNavigationEvents();
  bindResultActionEvents();
  bindLifestyleAndMatchEvents();

  try {
    const [fortunesData, petsData, benchmarksData, manifestData] = await Promise.all([
      fetch("./data/fortunes_16types.json").then((r) => r.json()),
      fetch("./data/pets_index.json").then((r) => r.json()),
      fetch("./data/benchmarks.json").then((r) => r.json()),
      fetch("./models/manifest.json").then((r) => r.json()),
    ]);

    appState.fortunesData = fortunesData;
    appState.petsData = petsData;
    appState.benchmarksData = benchmarksData;
    appState.manifestData = manifestData;
    appState.quiz = createQuizSessionState(getQuizQuestions().length || 20);

    renderHeroShowcase();
    renderQuickMbtiGrid();
    insightsCtrl.renderAll();

    const engineInfo = await initOnnxEngine(manifestData);
    appState.engineMode = engineInfo.mode;
    updateGlobalEnginePill();

    if (initialRoute.type) {
      openQuickMbtiResult(initialRoute.type, { syncUrl: false, axes4d: initialRoute.axes4d || null });
    }
    if (initialRoute.tab !== "oracle") switchTab(initialRoute.tab, { syncUrl: false });
    syncUrlState();
  } catch (err) {
    console.error("Pet MBTI bootstrap error:", err);
    const lbl = $("global-engine-label");
    if (lbl) lbl.textContent = "Load Error";
  }
}

document.addEventListener("DOMContentLoaded", bootstrap);
