/**
 * ONNX Demo & Data Insights Panel Controller.
 *
 * Renders cohort KPI strip, intake T1-T4 validation bars, $0/mo static edge
 * unit economics & A/B fairness simulation, 16-type MBTI balance grid,
 * Chi-square Day-0 statistical bridge table, pet_matcher_ranker.onnx SHA-256
 * provenance registry, and optional runtime cache drawer.
 */

import { el, pickLocalized } from "./dom_utils.js";
import { TIER_LABELS, CUE_LABELS } from "./i18n.js";

const MBTI_ORDER = [
  "INTJ", "INTP", "ENTJ", "ENTP",
  "INFJ", "INFP", "ENFJ", "ENFP",
  "ISTJ", "ISFJ", "ESTJ", "ESFJ",
  "ISTP", "ISFP", "ESTP", "ESFP",
];

const TIER_ORDER = [
  "T2_LongStay_Risk",
  "T1_Urgent_Medical",
  "T3_Growth_Boost",
  "T4_FastTrack_Ambassador",
];

const TIER_COLOR_CLASSES = {
  T1_Urgent_Medical: "fill-rose",
  T2_LongStay_Risk: "fill-amber",
  T3_Growth_Boost: "fill-blue",
  T4_FastTrack_Ambassador: "fill-emerald",
};

const byId = (id) => document.getElementById(id);

/**
 * Render KPI summary strip and intake-only T1-T4 priority validation bars.
 *
 * @param {object} bm Benchmarks payload
 * @param {object} mf ONNX model manifest payload
 * @param {string} lang Active language code
 * @param {(key: string, vars?: object|null) => string} getText
 */
export function renderCohortSummary(bm, mf, lang, getText) {
  const ad = bm.adoption_dataset;
  const econ = bm.unit_economics_1000_mau;
  const ab = bm.ab_fairness_simulation;
  const m1 = bm.models.pet_matcher_ranker;
  const totalOnnxKb = (
    mf.models.reduce((acc, m) => acc + Number(m.size_bytes || 0), 0) / 1000
  ).toFixed(1);

  const kpis = [
    {
      label: getText("kpi_onnx_label"),
      value: `${totalOnnxKb} KB`,
      sub: getText("kpi_onnx_sub"),
    },
    {
      label: getText("kpi_bridge_label"),
      value: `${ad.adopter_bridge.significant_axis_cue_pairs}/${ad.adopter_bridge.total_axis_cue_pairs}`,
      sub: `${ad.n_total_profiles.toLocaleString()} ${getText("profiles_unit")} · AUC ${m1.metrics.cv5_mlp_roc_auc.toFixed(4)}`,
    },
    {
      label: getText("kpi_edge_label"),
      value: `$${econ.architectures.static_edge_browser_onnx.monthly_cost_usd.toFixed(2)}/mo`,
      sub: getText("kpi_edge_sub", {
        mult: ab.lift_summary.t1_t2_sponsor_conversion_multiplier.toFixed(1),
      }),
    },
    {
      label: "8-Gate Zero-XSS PWA",
      value: "0 Sinks",
      sub: getText("kpi_pwa_sub"),
    },
  ];

  byId("transparency-kpi-strip")?.replaceChildren(
    ...kpis.map((k) =>
      el("div", { className: "kpi-card" }, [
        el("div", { className: "kpi-label", text: k.label }),
        el("div", { className: "kpi-value", text: k.value }),
        el("div", { className: "kpi-sub", text: k.sub }),
      ])
    )
  );

  byId("transparency-tier-bars")?.replaceChildren(
    ...TIER_ORDER.map((key) => {
      const row = ad.tier_validation[key];
      const pct = (row.actual_longstay_rate_speed4 * 100).toFixed(2);
      const barW = Math.min(100, Math.round(row.actual_longstay_rate_speed4 * 165));
      return el("div", { className: "bar-chart-item" }, [
        el("div", { className: "bar-chart-head" }, [
          el("strong", { text: pickLocalized(TIER_LABELS[key], lang, key) }),
          el("span", { text: `${pct}% (n=${row.count.toLocaleString()})` }),
        ]),
        el("div", { className: "mini-track" }, [
          el("div", {
            className: `mini-fill ${TIER_COLOR_CLASSES[key]}`,
            style: { width: `${barW}%` },
          }),
        ]),
      ]);
    })
  );
}

/**
 * Render $0/mo static edge unit economics & A/B fairness comparison block.
 *
 * @param {object} bm Benchmarks payload
 * @param {(key: string, vars?: object|null) => string} getText
 */
export function renderFairnessComparison(bm, getText) {
  const econ = bm.unit_economics_1000_mau;
  const ab = bm.ab_fairness_simulation;
  const arch = econ.architectures;
  const makeEconRow = (label, value, highlight = false) =>
    el("div", { className: `econ-row${highlight ? " highlight" : ""}` }, [
      el("span", {}, highlight ? [el("strong", { text: label })] : [label]),
      el("strong", { text: value }),
    ]);

  byId("transparency-econ-block")?.replaceChildren(
    el("div", { className: "econ-compare-grid" }, [
      makeEconRow(
        getText("econ_static"),
        `$${arch.static_edge_browser_onnx.monthly_cost_usd.toFixed(2)} / mo`,
        true
      ),
      makeEconRow(
        getText("econ_cpu"),
        `$${arch.cloud_cpu_api_baseline.monthly_cost_usd.toFixed(2)} / mo`
      ),
      makeEconRow(
        getText("econ_gpu"),
        `$${arch.cloud_gpu_api_baseline.monthly_cost_usd.toFixed(2)} / mo`
      ),
      makeEconRow(
        getText("econ_ab"),
        `${ab.control_popularity_only.t1_t2_sponsor_conversions} → ${ab.treatment_mbti_fairness_onnx.t1_t2_sponsor_conversions} (${ab.lift_summary.t1_t2_sponsor_conversion_multiplier}×)`
      ),
    ])
  );
}

/**
 * Render 16-type MBTI population balance grid, Chi-square Day-0 bridge table,
 * and ONNX model SHA-256 provenance registry.
 *
 * @param {object} bm Benchmarks payload
 * @param {object} mf ONNX model manifest payload
 * @param {string} lang Active language code
 * @param {(key: string, vars?: object|null) => string} getText
 */
export function renderCalibrationBridgeGrid(bm, mf, lang, getText) {
  const ad = bm.adoption_dataset;
  const mbtiMeta = byId("transparency-mbti-meta");
  if (mbtiMeta) {
    mbtiMeta.textContent = getText("mbti_chart_meta", {
      min: (ad.mbti_min_share * 100).toFixed(2),
      max: (ad.mbti_max_share * 100).toFixed(2),
      ent: ad.mbti_entropy_bits.toFixed(4),
    });
  }

  byId("transparency-mbti-chart")?.replaceChildren(
    ...MBTI_ORDER.map((code) => {
      const d = ad.mbti_distribution_16types[code];
      const pct = (d.share * 100).toFixed(2);
      const barW = Math.min(100, Math.round((d.share / 0.08) * 100));
      return el("div", { className: "mbti-dist-cell" }, [
        el("div", { className: "mbti-dist-head" }, [
          el("span", { text: code }),
          el("span", { text: `${pct}%` }),
        ]),
        el("div", { className: "mini-track" }, [
          el("div", { className: "mini-fill fill-blue", style: { width: `${barW}%` } }),
        ]),
      ]);
    })
  );

  const br = ad.adopter_bridge;
  const bridgeMeta = byId("transparency-bridge-meta");
  if (bridgeMeta) {
    bridgeMeta.textContent = getText("bridge_meta", {
      sig: br.significant_axis_cue_pairs,
      tot: br.total_axis_cue_pairs,
      alpha: br.bonferroni_alpha,
    });
  }

  byId("transparency-bridge-tbody")?.replaceChildren(
    ...br.top_highlights.map((h) => {
      const cueLbl = CUE_LABELS[h.adopter_cue]
        ? pickLocalized(CUE_LABELS[h.adopter_cue], lang)
        : h.adopter_cue;
      const pFmt = h.p_value < 1e-4 ? h.p_value.toExponential(2) : h.p_value.toFixed(4);
      return el("tr", {}, [
        el("td", {}, [el("strong", { text: `${h.axis} (${h.pos_pole} vs ${h.neg_pole})` })]),
        el("td", { text: cueLbl }),
        el("td", {
          text: `${h.pos_pole}: ${(h.rate_pos * 100).toFixed(1)}% vs ${h.neg_pole}: ${(
            h.rate_neg * 100
          ).toFixed(1)}%`,
        }),
        el("td", {}, [el("strong", { text: `${h.lift_pos_vs_neg.toFixed(2)}×` })]),
        el("td", { text: `${h.chi2.toFixed(1)} (p=${pFmt})` }),
      ]);
    })
  );

  byId("transparency-models-list")?.replaceChildren(
    ...mf.models.map((m) => {
      const kb = (m.size_bytes / 1000).toFixed(1);
      const lat = m.benchmarks ? `CPU p50 ${m.benchmarks.latency_b1_p50_ms} ms` : "";
      return el("div", { className: "model-reg-card" }, [
        el("div", { className: "pet-name-row" }, [
          el("strong", { text: m.file }),
          el("span", { className: "pet-mbti-pill", text: `opset ${m.opset} · ${m.license}` }),
        ]),
        el("div", {
          className: "pet-meta-line",
          text: `${m.architecture} · ${kb} KB (${m.size_bytes.toLocaleString()} B) · ${lat}`,
        }),
        el("div", { className: "pet-meta-line" }, [
          "Input: ",
          el("code", { text: `${m.inputs[0].name} [${m.inputs[0].shape.join(", ")}]` }),
          " → Output: ",
          el("code", { text: `${m.outputs[0].name} [${m.outputs[0].shape.join(", ")}]` }),
        ]),
        el("div", { className: "sha-code", text: `SHA-256: ${m.sha256}` }),
      ]);
    })
  );
}

function renderRuntimeCacheDrawer(status) {
  const drawerEl = byId("runtime-cache-status-summary");
  if (!drawerEl || !status) return;

  const caps = status.capabilities || {};
  drawerEl.replaceChildren(
    el("span", { className: "meta-chip" }, [
      "State: ",
      el("strong", { text: String(status.state || "direct") }),
    ]),
    el("span", { className: "meta-chip" }, [
      "Cached: ",
      el("strong", { text: `${status.cachedEntries || 0} entries` }),
    ]),
    el("span", { className: "meta-chip" }, [
      "WASM: ",
      el("strong", { text: caps.wasm ? "Ready" : "Unavailable" }),
    ])
  );
}

function wireInsightsActions(runtimeCache) {
  if (!runtimeCache) return;
  byId("btn-refresh-runtime-cache")?.addEventListener("click", async () => {
    const status = await runtimeCache.refresh();
    renderRuntimeCacheDrawer(status);
  });
  byId("btn-clear-runtime-cache")?.addEventListener("click", async () => {
    await runtimeCache.clearCaches();
    const status = await runtimeCache.refresh();
    renderRuntimeCacheDrawer(status);
  });
}

/**
 * Create and wire the ONNX Demo & Data Insights panel controller.
 *
 * @param {object} deps
 * @param {() => string} deps.getLang
 * @param {(key: string, vars?: object|null) => string} deps.getText
 * @param {() => object|null} deps.getBenchmarks
 * @param {() => object|null} deps.getManifest
 * @param {object} [deps.runtimeCache]
 * @returns {{ renderAll: () => void, updateRuntimeCacheStatus: (status: object) => void, refreshLanguage: () => void }}
 */
export function createInsightsPanelController({
  getLang = () => "en",
  getText = (k) => k,
  getBenchmarks = () => null,
  getManifest = () => null,
  runtimeCache = null,
} = {}) {
  wireInsightsActions(runtimeCache);

  const renderAll = () => {
    const bm = getBenchmarks();
    const mf = getManifest();
    if (bm && mf) {
      const lang = getLang();
      renderCohortSummary(bm, mf, lang, getText);
      renderFairnessComparison(bm, getText);
      renderCalibrationBridgeGrid(bm, mf, lang, getText);
    }
    if (runtimeCache && typeof runtimeCache.getStatus === "function") {
      renderRuntimeCacheDrawer(runtimeCache.getStatus());
    }
  };

  return {
    renderAll,
    updateRuntimeCacheStatus: renderRuntimeCacheDrawer,
    refreshLanguage: renderAll,
  };
}
