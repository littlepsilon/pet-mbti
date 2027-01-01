/**
 * Viral Editorial Social Share Card (1080x1350) & Shareable Summary Report Sheet (1600x1000) PNG Exporter.
 * Draws illustrated animal portraits (with automatic SVG fallback), MBTI identity,
 * 4-axis percentage balance bars, strengths & temperament, 3-domain life insights,
 * daily animal fortune, ONNX shelter match badge, and Pet MBTI branding onto Canvas.
 */

import { renderAnimalAvatarSvg, renderPetSpeciesSvg } from "./avatars.js";
import { pickLocalized } from "./dom_utils.js";

const FONT_STACK =
  '"Noto Sans KR", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
const SERIF_STACK = '"Gowun Batang", "Noto Serif KR", Georgia, serif';

const LATIN_AXES = [
  ["E", "I"],
  ["S", "N"],
  ["T", "F"],
  ["J", "P"],
];

const EXPORT_COPY = {
  en: {
    axes: LATIN_AXES,
    cardHeader: "PET MBTI · ANIMAL PERSONALITY & ORACLE",
    tempLabel: "TEMPERAMENT PROFILE",
    insightsHeading: "EVERYDAY INSIGHTS",
    fortuneCardHeading: "TODAY'S ANIMAL-INSTINCT FORTUNE",
    luckyAction: "LUCKY ACTION",
    luckyItem: "LUCKY ITEM",
    bestMatch: "BEST MATCH",
    rival: "PLAYFUL RIVAL",
    cardFooter: "Pet MBTI · Get Your Animal MBTI Report · Private in Your Browser",
    reportTitle: "PET MBTI · PERSONAL ANIMAL REPORT",
    reportSub: "Temperament · Everyday Insights · Work/Relationship/Healing · Daily Oracle & Gentle Daily Note",
    reportBadge: "16 Animal MBTI · Animal Personality Guide",
    quoteHeading: "✦ PERSONAL SIGNATURE QUOTE",
    axisHeading: "4-AXIS TEMPERAMENT BALANCE",
    strengthsHeading: "✦ OBSERVED STRENGTHS IN ACTION",
    tempCognitiveHeading: "TEMPERAMENT & COGNITIVE PROFILE",
    lifeHeading: "WORK · RELATIONSHIPS · HEALING RITUAL",
    workLabel: "💼 WORK & LEADERSHIP",
    relLabel: "💛 RELATIONSHIPS & CARE",
    healLabel: "🌿 HEALING RITUAL",
    fortuneReportHeading: "TODAY'S ANIMAL FORTUNE",
    bestMatchHeart: "♥ BEST MATCH",
    rivalSpark: "✦ PLAYFUL RIVAL",
    onnxMatchLabel: "COMPANION MATCH",
    cat: "Cat",
    dog: "Dog",
    ageUnit: "mo",
    rhythmMatch: "% Rhythm Match",
    localMatchNote: "Matched privately on your device",
    onnxFallbackTitle: "100% BROWSER-LOCAL ONNX MATCHING",
    onnxFallbackBody: "16.5 KB on-device ONNX model (pet_matcher_ranker.onnx) matches your rhythm across 192 shelter profiles with zero server uploads.",
    promoHeadline: "Free Animal MBTI Test · Pet MBTI",
    promoSub: "Private on Device · 16 Animal Reports",
  },
  ko: {
    axes: [
      ["외향 E", "내향 I"],
      ["감각 S", "직관 N"],
      ["사고 T", "감정 F"],
      ["판단 J", "인식 P"],
    ],
    cardHeader: "PET MBTI · 따뜻한 동물 MBTI & 오늘의 점괘",
    tempLabel: "기질 해설",
    insightsHeading: "상황별 행동 패턴",
    fortuneCardHeading: "오늘의 따뜻한 동물 점괘",
    luckyAction: "오늘의 행운 행동",
    luckyItem: "오늘의 행운 아이템",
    bestMatch: "환상의 찰떡궁합",
    rival: "환장하는 천적",
    cardFooter: "Pet MBTI · 나도 동물 MBTI 보고서 받아보기 · 100% 브라우저 로컬 ONNX",
    reportTitle: "Pet MBTI · 동물 MBTI 종합 성향 보고서",
    reportSub: "나의 기질 · 상황별 강점 · 일/관계/힐링 인사이트 · 오늘의 점괘 & 온디바이스 ONNX 매칭",
    reportBadge: "16종 동물 MBTI · 반려동물 성향 아카이브",
    quoteHeading: "✦ 나를 한 문장으로 표현한다면",
    axisHeading: "4축 성향 밸런스",
    strengthsHeading: "✦ 일상에서 자연스럽게 드러나는 강점",
    tempCognitiveHeading: "기질 · 인지 심리 해설",
    lifeHeading: "일 · 관계 · 힐링 3영역 라이프 인사이트",
    workLabel: "💼 일 · 리더십",
    relLabel: "💛 가족 · 관계 케미",
    healLabel: "🌿 하루 끝 힐링 루틴",
    fortuneReportHeading: "오늘의 따뜻한 동물 점괘",
    bestMatchHeart: "♥ 환상의 찰떡궁합",
    rivalSpark: "✦ 다른 매력 파트너",
    onnxMatchLabel: "성향이 닮은 보호소 친구",
    cat: "고양이",
    dog: "강아지",
    ageUnit: "개월",
    rhythmMatch: "% 성향 리듬",
    localMatchNote: "브라우저 로컬 ONNX 실시간 매칭",
    onnxFallbackTitle: "100% 브라우저 로컬 ONNX 매칭",
    onnxFallbackBody: "서버 전송 없이 브라우저 속 16.5 KB 온디바이스 ONNX 모델(pet_matcher_ranker.onnx)이 192마리 보호소 친구와 나의 리듬을 실시간 분석합니다.",
    promoHeadline: "무료 동물 MBTI 테스트 · Pet MBTI",
    promoSub: "100% 브라우저 로컬 ONNX · 16종 보고서",
  },
  ms: {
    axes: LATIN_AXES,
    cardHeader: "PET MBTI · SALON MBTI HAIWAN & RAMALAN",
    tempLabel: "PROFIL TEMPERAMEN",
    insightsHeading: "CORAK TINDAKAN HARIAN",
    fortuneCardHeading: "RAMALAN NALURI HAIWAN HARI INI",
    luckyAction: "TINDAKAN BERTUAH",
    luckyItem: "ITEM BERTUAH",
    bestMatch: "PADANAN SERASI",
    rival: "PESAING MANJA",
    cardFooter: "Pet MBTI · Dapatkan Laporan MBTI Haiwan · 100% ONNX Tempatan",
    reportTitle: "PET MBTI · LAPORAN PENUH MBTI HAIWAN",
    reportSub: "Temperamen · Kekuatan Harian · Kerja/Hubungan/Pemulihan · Ramalan & ONNX Peranti",
    reportBadge: "16 MBTI Haiwan × ONNX Peranti",
    quoteHeading: "✦ UNGKAPAN KHAS DIRI",
    axisHeading: "IMBANGAN TEMPERAMEN 4-PAKSI",
    strengthsHeading: "✦ KEKUATAN SEMULA JADI ANDA",
    tempCognitiveHeading: "PROFIL TEMPERAMEN & KOGNITIF",
    lifeHeading: "KERJA · HUBUNGAN · RITUAL KETENANGAN",
    workLabel: "💼 KERJA & KEPIMPINAN",
    relLabel: "💛 HUBUNGAN & PRIHATIN",
    healLabel: "🌿 RITUAL KETENANGAN",
    fortuneReportHeading: "RAMALAN HAIWAN HARI INI",
    bestMatchHeart: "♥ PADANAN SERASI",
    rivalSpark: "✦ PESAING MANJA",
    onnxMatchLabel: "PADANAN PERLINDUNGAN ONNX",
    cat: "Kucing",
    dog: "Anjing",
    ageUnit: "bln",
    rhythmMatch: "% Keserasian",
    localMatchNote: "Dipadankan terus dalam pelayar ONNX",
    onnxFallbackTitle: "100% PADANAN ONNX TEMPATAN PELAYAR",
    onnxFallbackBody: "Model ONNX 16.5 KB terus dalam pelayar (pet_matcher_ranker.onnx) memadankan profil anda merentas 192 haiwan perlindungan tanpa muat naik pelayan.",
    promoHeadline: "Ujian MBTI Haiwan Percuma · Pet MBTI",
    promoSub: "100% ONNX Pelayar · 16 Laporan Haiwan",
  },
};

function getExportCopy(lang) {
  return EXPORT_COPY[lang] || EXPORT_COPY.en;
}

function loadImageUrl(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = url;
  });
}

function loadSvgAsImage(svgMarkup) {
  return new Promise((resolve, reject) => {
    const encoded = encodeURIComponent(svgMarkup)
      .replace(/'/g, "%27")
      .replace(/"/g, "%22");
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = `data:image/svg+xml;charset=utf-8,${encoded}`;
  });
}

async function loadPortraitWithFallback(mbtiCode, typeData, svgSize = 260) {
  const code = String(mbtiCode || "INTJ").toUpperCase();
  const imgPath = (typeData && typeData.image_path) || `./assets/mbti/${code}.jpg`;
  try {
    return await loadImageUrl(imgPath);
  } catch (_err) {
    try {
      return await loadSvgAsImage(renderAnimalAvatarSvg(code, svgSize));
    } catch (_svgErr) {
      return null;
    }
  }
}

async function loadPetMedallion(petObj) {
  if (!petObj) return null;
  try {
    const svg = renderPetSpeciesSvg(
      petObj.species || "dog",
      petObj.color || "Brown",
      petObj.mbti || "ENFJ",
      96
    );
    return await loadSvgAsImage(svg);
  } catch (_err) {
    return null;
  }
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawBox(ctx, x, y, w, h, r, fill, stroke = null, lineWidth = 1.5) {
  drawRoundedRect(ctx, x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawText(ctx, text, x, y, font, color, align = "left") {
  ctx.fillStyle = color;
  ctx.font = font;
  ctx.textAlign = align;
  ctx.fillText(text, x, y);
  if (align !== "left") ctx.textAlign = "left";
}

function drawCoverImage(ctx, img, x, y, w, h, radius) {
  const iw = img.naturalWidth || img.width || w;
  const ih = img.naturalHeight || img.height || h;
  const scale = Math.max(w / iw, h / ih);
  const sw = iw * scale;
  const sh = ih * scale;
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, radius);
  ctx.clip();
  const offY = sh > h ? (h - sh) * 0.25 : (h - sh) / 2;
  ctx.drawImage(img, x + (w - sw) / 2, y + offY, sw, sh);
  ctx.restore();
}

function fitLineEllipsis(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let out = text;
  while (out.length > 1 && ctx.measureText(`${out}…`).width > maxWidth) {
    out = out.slice(0, -1).trimEnd();
  }
  return `${out}…`;
}

function wrapText(ctx, text, maxWidth, maxLines = 4) {
  const str = String(text || "").trim();
  if (!str) return [];
  const hasSpaces = str.includes(" ");
  const tokens = hasSpaces ? str.split(/\s+/) : Array.from(str);
  const joiner = hasSpaces ? " " : "";
  const lines = [];
  let current = "";
  let truncated = false;

  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i];
    const test = current ? current + joiner + tok : tok;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else if (lines.length < maxLines - 1) {
      if (current) {
        lines.push(fitLineEllipsis(ctx, current, maxWidth));
        current = tok;
      } else {
        lines.push(fitLineEllipsis(ctx, tok, maxWidth));
        current = "";
      }
    } else {
      truncated = true;
      break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(fitLineEllipsis(ctx, truncated ? `${current}…` : current, maxWidth));
  }
  return lines;
}

function drawWrappedLines(ctx, text, x, y, maxWidth, maxLines, lineHeight, font, color, align = "left") {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  const lines = wrapText(ctx, text, maxWidth, maxLines);
  lines.forEach((line, i) => ctx.fillText(line, x, y + i * lineHeight));
  if (align !== "left") ctx.textAlign = "left";
  return lines.length;
}

function drawDividerLine(ctx, x1, x2, y, color = "#ece3d6", width = 1.5) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2, y);
  ctx.stroke();
}

function drawCornerLeaf(ctx, cx, cy, sx, sy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sx, sy);
  ctx.strokeStyle = "#c9a56b";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, 22);
  ctx.quadraticCurveTo(2, 2, 22, 0);
  ctx.stroke();
  ctx.fillStyle = "rgba(201, 165, 107, 0.28)";
  ctx.beginPath();
  ctx.ellipse(9, 9, 4.5, 2.2, Math.PI / 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBotanicalSheetBase(ctx, W, H, { ribbonH, mx, my, mb, r1, r2, leafInsetX, leafTopY, leafBotY }) {
  ctx.fillStyle = "#fbf8f3";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#2f6f5e";
  ctx.fillRect(0, 0, W, ribbonH);

  drawBox(ctx, mx, my, W - mx * 2, H - my - mb, r1, "#fffdf9", "#e7ddd0", 2);
  drawBox(ctx, mx + 11, my + 11, W - (mx + 11) * 2, H - my - mb - 22, r2, null, "rgba(201, 165, 107, 0.44)", 1.2);

  drawCornerLeaf(ctx, leafInsetX, leafTopY, 1, 1);
  drawCornerLeaf(ctx, W - leafInsetX, leafTopY, -1, 1);
  drawCornerLeaf(ctx, leafInsetX, leafBotY, 1, -1);
  drawCornerLeaf(ctx, W - leafInsetX, leafBotY, -1, -1);
}

function drawGoldSeal(ctx, cx, cy, r = 13) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = "#f7eedb";
  ctx.fill();
  ctx.strokeStyle = "#c9a56b";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  drawText(ctx, "✦", cx, cy + Math.round(r * 0.34), `700 ${Math.round(r * 0.92)}px ${FONT_STACK}`, "#b78842", "center");
  ctx.restore();
}

function drawPawEmblem(ctx, cx, cy, r = 22) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = "#eef5f2";
  ctx.fill();
  ctx.strokeStyle = "#2f6f5e";
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.fillStyle = "#2f6f5e";
  ctx.beginPath();
  ctx.ellipse(cx, cy + r * 0.22, r * 0.3, r * 0.23, 0, 0, Math.PI * 2);
  ctx.fill();

  const toes = [
    [-0.4, -0.1, -0.35, 0.12, 0.17],
    [-0.15, -0.32, -0.12, 0.12, 0.18],
    [0.15, -0.32, 0.12, 0.12, 0.18],
    [0.4, -0.1, 0.35, 0.12, 0.17],
  ];
  for (const [ox, oy, rot, rx, ry] of toes) {
    ctx.beginPath();
    ctx.ellipse(cx + r * ox, cy + r * oy, r * rx, r * ry, rot, 0, Math.PI * 2);
    ctx.fill();
  }
  drawText(ctx, "✦", cx + r * 0.72, cy - r * 0.58, `700 ${Math.round(r * 0.55)}px ${FONT_STACK}`, "#c9a56b", "center");
  ctx.restore();
}

function drawGeometricPromoBadge(ctx, x, y, size) {
  ctx.save();
  drawBox(ctx, x, y, size, size, 12, "#193d33", "rgba(243, 215, 155, 0.65)", 1.5);
  const pad = 10;
  const fSize = 18;
  for (const [fx, fy] of [[x + pad, y + pad], [x + size - pad - fSize, y + pad], [x + pad, y + size - pad - fSize]]) {
    drawBox(ctx, fx, fy, fSize, fSize, 4, null, "#f3d79b", 2);
    drawBox(ctx, fx + 5, fy + 5, fSize - 10, fSize - 10, 2, "#fffdf9");
  }
  const cells = [
    [0.54, 0.2], [0.64, 0.2], [0.54, 0.3], [0.36, 0.54], [0.66, 0.54],
    [0.76, 0.54], [0.54, 0.66], [0.66, 0.66], [0.76, 0.76], [0.54, 0.78],
  ];
  for (const [rx, ry] of cells) {
    drawBox(ctx, x + size * rx, y + size * ry, 5.5, 5.5, 1.5, "rgba(255, 253, 249, 0.85)");
  }
  const cx = x + size / 2;
  const cy = y + size / 2 + 2;
  ctx.fillStyle = "#f3d79b";
  ctx.beginPath();
  ctx.ellipse(cx, cy + 3, 6.5, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  for (const [tx, ty] of [[-7, -3], [-2.5, -7], [2.5, -7], [7, -3]]) {
    ctx.beginPath();
    ctx.arc(cx + tx, cy + ty, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawAxisBalanceRows(ctx, { axes4d, lang = "en", isKo, accent, x, y, width, rowStep, fontSize, cols = 1 }) {
  const safeAxes = Array.isArray(axes4d) && axes4d.length >= 4 ? axes4d : [0, 0, 0, 0];
  const resolvedLang = isKo ? "ko" : lang;
  const labels = getExportCopy(resolvedLang).axes;
  const defs = labels.map(([pos, neg], idx) => ({ pos, neg, val: safeAxes[idx] || 0 }));

  defs.forEach((ax, idx) => {
    const col = cols === 2 ? idx % 2 : 0;
    const row = cols === 2 ? Math.floor(idx / 2) : idx;
    const bx = x + col * (width + 20);
    const by = y + row * rowStep;
    const posPct = Math.max(0, Math.min(100, Math.round(((ax.val + 1) / 2) * 100)));
    const negPct = 100 - posPct;
    const posWins = posPct >= 50;

    drawText(ctx, `${ax.pos} ${posPct}%`, bx, by, `${posWins ? 700 : 500} ${fontSize}px ${FONT_STACK}`, posWins ? "#1e293b" : "#64748b");
    drawText(ctx, `${negPct}% ${ax.neg}`, bx + width, by, `${posWins ? 500 : 700} ${fontSize}px ${FONT_STACK}`, posWins ? "#64748b" : "#1e293b", "right");

    drawBox(ctx, bx, by + 9, width, 11, 5.5, "#ece7df");
    const fillW = Math.max(16, (width * (posWins ? posPct : negPct)) / 100);
    drawBox(ctx, posWins ? bx : bx + width - fillW, by + 9, fillW, 11, 5.5, accent);
  });
}

function drawFramedPortrait(ctx, img, x, y, size, radius, tintHex) {
  drawBox(ctx, x, y, size, size, radius, tintHex || "#f5efe6");
  if (img) drawCoverImage(ctx, img, x + 4, y + 4, size - 8, size - 8, Math.max(8, radius - 4));
  drawBox(ctx, x, y, size, size, radius, null, "#c9a56b", 3);
}

function triggerCanvasDownload(canvas, filename) {
  const dataUrl = canvas.toDataURL("image/png");
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  return dataUrl;
}

/* ==================== Portrait Card (1080x1350) Sub-Renderers ==================== */

function drawPortraitCardHeader(ctx, width, copy, dateStr) {
  drawText(ctx, copy.cardHeader, 88, 96, `700 19px ${FONT_STACK}`, "#2f6f5e");
  drawGoldSeal(ctx, width - 242, 89, 13);
  drawText(ctx, dateStr, width - 88, 96, `500 19px ${FONT_STACK}`, "#786a60", "right");
  drawDividerLine(ctx, 88, width - 88, 118);
}

function drawPortraitCardIdentity(ctx, width, { mainImg, mbtiCode, typeData, lang }) {
  drawFramedPortrait(ctx, mainImg, 88, 136, 232, 26, typeData && typeData.bg_tint_hex);

  const infoX = 352;
  drawBox(ctx, infoX, 142, 112, 42, 10, "#2f6f5e");
  drawText(ctx, mbtiCode, infoX + 56, 171, `700 24px ${FONT_STACK}`, "#fffdf9", "center");
  drawText(ctx, pickLocalized(typeData && typeData.animal_name, lang), infoX + 128, 171, `600 22px ${FONT_STACK}`, "#786a60");

  const titleCount = drawWrappedLines(
    ctx, pickLocalized(typeData && typeData.title, lang), infoX, 230, 624, 2, 44, `700 38px ${SERIF_STACK}`, "#2c2420"
  );
  drawWrappedLines(
    ctx, pickLocalized(typeData && typeData.tagline, lang), infoX, 230 + titleCount * 44 + 6, 624, 2, 29, `500 20.5px ${FONT_STACK}`, "#574b44"
  );

  const traits = pickLocalized(typeData && typeData.traits, lang, []);
  let tx = infoX;
  ctx.font = `600 18px ${FONT_STACK}`;
  for (const trait of (Array.isArray(traits) ? traits : []).slice(0, 3)) {
    const label = `#${trait}`;
    const tw = ctx.measureText(label).width + 24;
    if (tx + tw > width - 88) break;
    drawBox(ctx, tx, 334, tw, 34, 17, "#f4f1ec", "#e5e0d8", 1.5);
    drawText(ctx, label, tx + 12, 356, `600 18px ${FONT_STACK}`, "#334155");
    tx += tw + 10;
  }

  const shareQuote = pickLocalized(typeData && typeData.share_quote, lang);
  if (!shareQuote) return 414;

  drawBox(ctx, 88, 384, width - 176, 38, 12, "#fdf7eb", "#e8d6b6", 1.2);
  drawWrappedLines(ctx, `“${shareQuote}”`, width / 2, 409, width - 216, 1, 20, `600 16.5px ${SERIF_STACK}`, "#6c4f21", "center");
  return 442;
}

function drawPortraitCardInsights(ctx, width, startY, { typeData, lang, copy, accent }) {
  let cursorY = startY;
  const tempSource =
    pickLocalized(typeData && typeData.temperament_profile, lang) ||
    pickLocalized(typeData && typeData.charm_point, lang);

  if (tempSource) {
    ctx.font = `400 18px ${FONT_STACK}`;
    const tempLines = wrapText(ctx, tempSource, width - 236, 2);
    if (tempLines.length > 0) {
      const tpH = 40 + tempLines.length * 25;
      drawBox(ctx, 88, cursorY, width - 176, tpH, 16, "#fdf9f0", "#e6d8bd", 1.4);
      drawText(ctx, copy.tempLabel, 114, cursorY + 25, `700 14px ${FONT_STACK}`, "#9b7230");
      ctx.fillStyle = "#3a312b";
      ctx.font = `400 18px ${FONT_STACK}`;
      tempLines.forEach((line, i) => ctx.fillText(line, 114, cursorY + 52 + i * 25));
      cursorY += tpH + 12;
    }
  }

  const factChecks = pickLocalized(typeData && typeData.fact_checks, lang, []);
  if (Array.isArray(factChecks) && factChecks.length > 0) {
    const fcH = 156;
    drawBox(ctx, 88, cursorY, width - 176, fcH, 18, "#f8f6f2", "#e5e0d8", 1.5);
    drawText(ctx, copy.insightsHeading, 114, cursorY + 30, `700 16px ${FONT_STACK}`, accent);
    factChecks.slice(0, 3).forEach((line, idx) => {
      const ly = cursorY + 64 + idx * 36;
      drawBox(ctx, 114, ly - 18, 24, 24, 12, accent);
      drawText(ctx, String(idx + 1), 126, ly - 1, `700 14px ${FONT_STACK}`, "#ffffff", "center");
      drawWrappedLines(ctx, line, 150, ly, width - 260, 1, 20, `500 18px ${FONT_STACK}`, "#1e293b");
    });
    cursorY += fcH + 12;
  }

  return cursorY;
}

function drawPortraitCardBody(ctx, width, height, {
  typeData, activeFortune, axes4d, lang, copy, accent, barStartY,
  compatTitle, rivalTitle, compatTypeData, rivalTypeData, compatImg, rivalImg,
}) {
  drawAxisBalanceRows(ctx, { axes4d, lang, accent, x: 88, y: barStartY, width: 442, rowStep: 50, fontSize: 17, cols: 2 });

  const fBoxY = drawPortraitCardInsights(ctx, width, barStartY + 104, { typeData, lang, copy, accent });
  const compY = height - 194;
  const fBoxH = Math.max(246, compY - fBoxY - 14);

  drawBox(ctx, 88, fBoxY, width - 176, fBoxH, 18, "#faf8f5", "#e5e0d8", 1.5);
  drawText(ctx, copy.fortuneCardHeading, 114, fBoxY + 32, `700 16px ${FONT_STACK}`, "#2f6f5e");

  const hCount = drawWrappedLines(
    ctx, pickLocalized(activeFortune.headline, lang), 114, fBoxY + 66, width - 228, 2, 30, `700 23px ${SERIF_STACK}`, "#1e293b"
  );
  drawWrappedLines(
    ctx, pickLocalized(activeFortune.reading, lang), 114, fBoxY + 68 + hCount * 30 + 4, width - 228, 3, 26, `400 19px ${FONT_STACK}`, "#475569"
  );

  const luckyY = fBoxY + fBoxH - 82;
  const luckyW = (width - 228 - 16) / 2;
  [
    [114, copy.luckyAction, pickLocalized(activeFortune.lucky_action, lang)],
    [114 + luckyW + 16, copy.luckyItem, pickLocalized(activeFortune.lucky_item, lang)],
  ].forEach(([lx, label, val]) => {
    drawBox(ctx, lx, luckyY, luckyW, 68, 12, "#ffffff", "#e5e0d8", 1.5);
    drawText(ctx, label, lx + 14, luckyY + 23, `700 13.5px ${FONT_STACK}`, "#64748b");
    drawWrappedLines(ctx, val, lx + 14, luckyY + 49, luckyW - 28, 1, 20, `600 16.5px ${FONT_STACK}`, "#1e293b");
  });

  const chipW = (width - 176 - 20) / 2;
  [
    [88, "#ecfdf5", "#a7f3d0", "#047857", copy.bestMatch, typeData.compatible_type,
      compatTitle || pickLocalized(compatTypeData && compatTypeData.title, lang, typeData.compatible_type), compatImg],
    [88 + chipW + 20, "#fffbeb", "#fde68a", "#b45309", copy.rival, typeData.rival_type,
      rivalTitle || pickLocalized(rivalTypeData && rivalTypeData.title, lang, typeData.rival_type), rivalImg],
  ].forEach(([cx, bg, border, tagColor, tagText, pairCode, title, portraitImg]) => {
    drawBox(ctx, cx, compY, chipW, 98, 16, bg, border, 1.5);
    if (portraitImg) drawCoverImage(ctx, portraitImg, cx + 16, compY + 14, 70, 70, 14);
    const textX = portraitImg ? cx + 102 : cx + 22;
    const textMaxW = chipW - (portraitImg ? 118 : 40);
    drawText(ctx, tagText, textX, compY + 36, `700 15px ${FONT_STACK}`, tagColor);
    drawWrappedLines(ctx, `${pairCode} · ${title}`, textX, compY + 71, textMaxW, 1, 24, `700 21px ${FONT_STACK}`, "#1e293b");
  });

  drawText(ctx, copy.cardFooter, width / 2, height - 25, `700 17.5px ${FONT_STACK}`, "#2f6f5e", "center");
}

/**
 * 1080x1350 Vertical Keepsake Story Card PNG Exporter (Instagram Story / KakaoTalk).
 * @param {object} options
 * @returns {Promise<string>} Rendered PNG data URL after triggering download.
 */
export async function exportOracleCardPng({
  mbtiCode,
  typeData,
  fortune,
  axes4d,
  dateStr,
  lang,
  compatTitle,
  rivalTitle,
  compatTypeData = null,
  rivalTypeData = null,
}) {
  if (typeof document !== "undefined" && document.fonts?.ready) { await document.fonts.ready; }
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  const accent = (typeData && typeData.accent_hex) || "#2f6f5e";
  const copy = getExportCopy(lang);
  const activeFortune = fortune || (typeData && typeData.fortunes && typeData.fortunes[0]) || {};

  const [mainImg, compatImg, rivalImg] = await Promise.all([
    loadPortraitWithFallback(mbtiCode, typeData, 260),
    loadPortraitWithFallback(typeData && typeData.compatible_type, compatTypeData, 96),
    loadPortraitWithFallback(typeData && typeData.rival_type, rivalTypeData, 96),
  ]);

  drawBotanicalSheetBase(ctx, W, H, {
    ribbonH: 12, mx: 48, my: 44, mb: 66, r1: 28, r2: 22, leafInsetX: 68, leafTopY: 64, leafBotY: H - 86,
  });
  drawPortraitCardHeader(ctx, W, copy, dateStr);
  const barStartY = drawPortraitCardIdentity(ctx, W, { mainImg, mbtiCode, typeData, lang });
  drawPortraitCardBody(ctx, W, H, {
    typeData, activeFortune, axes4d, lang, copy, accent, barStartY,
    compatTitle, rivalTitle, compatTypeData, rivalTypeData, compatImg, rivalImg,
  });

  return triggerCanvasDownload(canvas, `pet-mbti-${String(mbtiCode).toLowerCase()}-${dateStr}.png`);
}

/* ==================== Summary Report Sheet (1600x1000) Sub-Renderers ==================== */

function drawReportHeader(ctx, width, { copy, safeDate, quizModeLabel }) {
  drawPawEmblem(ctx, 80, 80, 22);
  drawText(ctx, copy.reportTitle, 116, 76, `700 25px ${FONT_STACK}`, "#2c2420");
  drawText(ctx, copy.reportSub, 116, 100, `500 14px ${FONT_STACK}`, "#6b5e54");

  ctx.font = `600 15px ${FONT_STACK}`;
  const dateW = ctx.measureText(safeDate).width;
  drawText(ctx, safeDate, width - 56, 85, `600 15px ${FONT_STACK}`, "#786a60", "right");

  const sealCx = width - 56 - dateW - 22;
  drawGoldSeal(ctx, sealCx, 80, 12);

  const reportBadgeText = copy.reportBadge;
  ctx.font = `700 13px ${FONT_STACK}`;
  const rBadgeW = ctx.measureText(reportBadgeText).width + 26;
  const rBadgeX = sealCx - 18 - rBadgeW;
  drawBox(ctx, rBadgeX, 65, rBadgeW, 30, 15, "#eef5f2", "#bcd4cb", 1.2);
  drawText(ctx, reportBadgeText, rBadgeX + 13, 85, `700 13px ${FONT_STACK}`, "#2f6f5e");

  if (quizModeLabel) {
    const modeW = ctx.measureText(quizModeLabel).width + 24;
    const modeX = rBadgeX - 10 - modeW;
    drawBox(ctx, modeX, 65, modeW, 30, 15, "#fdf6e9", "#e4cfa8", 1.2);
    drawText(ctx, quizModeLabel, modeX + 12, 85, `700 13px ${FONT_STACK}`, "#8c6326");
  }

  drawDividerLine(ctx, 56, width - 56, 122);
}

function drawReportLeftColumn(ctx, { col1X, col1W, mainImg, code, typeData, axes4d, lang, copy, accent }) {
  drawBox(ctx, col1X, 138, col1W, 410, 20, "#faf7f1", "#e8dfd2", 1.5);
  drawFramedPortrait(ctx, mainImg, col1X + (col1W - 220) / 2, 156, 220, 22, typeData && typeData.bg_tint_hex);

  const animalName = pickLocalized(typeData && typeData.animal_name, lang);
  ctx.font = `600 18px ${FONT_STACK}`;
  const rowStartX = col1X + (col1W - (88 + (animalName ? 12 + ctx.measureText(animalName).width : 0))) / 2;
  drawBox(ctx, rowStartX, 392, 88, 32, 9, "#2f6f5e");
  drawText(ctx, code, rowStartX + 44, 414, `700 18px ${FONT_STACK}`, "#fffdf9", "center");
  if (animalName) drawText(ctx, animalName, rowStartX + 100, 414, `600 18px ${FONT_STACK}`, "#6b5e54");

  drawWrappedLines(ctx, pickLocalized(typeData && typeData.title, lang, code), col1X + col1W / 2, 454, col1W - 36, 1, 30, `700 26px ${SERIF_STACK}`, "#2c2420", "center");
  drawWrappedLines(ctx, pickLocalized(typeData && typeData.tagline, lang), col1X + col1W / 2, 480, col1W - 44, 2, 20, `500 14.5px ${FONT_STACK}`, "#574b44", "center");

  const traits = pickLocalized(typeData && typeData.traits, lang, []);
  const traitList = (Array.isArray(traits) ? traits : []).slice(0, 3).map((t) => `#${t}`);
  ctx.font = `600 13px ${FONT_STACK}`;
  const traitWidths = traitList.map((t) => ctx.measureText(t).width + 20);
  let trx = col1X + (col1W - (traitWidths.reduce((a, b) => a + b, 0) + Math.max(0, traitWidths.length - 1) * 8)) / 2;
  traitList.forEach((label, idx) => {
    const tw = traitWidths[idx];
    if (trx + tw > col1X + col1W - 12) return;
    drawBox(ctx, trx, 514, tw, 26, 13, "#ffffff", "#dfd7cb", 1.2);
    drawText(ctx, label, trx + 10, 531.5, `600 13px ${FONT_STACK}`, "#334155");
    trx += tw + 8;
  });

  drawBox(ctx, col1X, 562, col1W, 116, 16, "#fdf8ed", "#e5d3b0", 1.4);
  drawText(ctx, copy.quoteHeading, col1X + 20, 586, `700 12.5px ${FONT_STACK}`, "#9b7230");
  const quoteTxt = pickLocalized(typeData && typeData.share_quote, lang) || pickLocalized(typeData && typeData.tagline, lang);
  drawWrappedLines(ctx, `“${quoteTxt}”`, col1X + 20, 614, col1W - 40, 3, 22, `600 15.5px ${SERIF_STACK}`, "#2c2420");

  drawBox(ctx, col1X, 692, col1W, 254, 16, "#faf7f1", "#e8dfd2", 1.5);
  drawText(ctx, copy.axisHeading, col1X + 22, 720, `700 13.5px ${FONT_STACK}`, "#2f6f5e");
  drawAxisBalanceRows(ctx, { axes4d, lang, accent, x: col1X + 22, y: 750, width: col1W - 44, rowStep: 49, fontSize: 14, cols: 1 });
}

function drawReportCenterColumn(ctx, { col2X, col2W, typeData, lang, copy, accent }) {
  drawBox(ctx, col2X, 138, col2W, 154, 18, "#eef6f2", "#9ec9b8", 1.8);
  ctx.save();
  drawRoundedRect(ctx, col2X, 138, col2W, 154, 18);
  ctx.clip();
  ctx.fillStyle = "#2f6f5e";
  ctx.fillRect(col2X, 138, 7, 154);
  ctx.restore();
  drawText(ctx, copy.strengthsHeading, col2X + 24, 166, `700 14px ${FONT_STACK}`, "#1f594a");
  const praiseTxt = pickLocalized(typeData && typeData.recognition_praise, lang) || pickLocalized(typeData && typeData.charm_point, lang);
  drawWrappedLines(ctx, praiseTxt, col2X + 24, 192, col2W - 46, 5, 20, `500 14px ${FONT_STACK}`, "#1c312a");

  drawBox(ctx, col2X, 304, col2W, 128, 16, "#fdfaf4", "#e6dccd", 1.4);
  drawText(ctx, copy.tempCognitiveHeading, col2X + 22, 330, `700 13.5px ${FONT_STACK}`, "#8c6326");
  drawWrappedLines(ctx, pickLocalized(typeData && typeData.temperament_profile, lang), col2X + 22, 355, col2W - 44, 4, 19.5, `400 13.5px ${FONT_STACK}`, "#3a312b");

  drawBox(ctx, col2X, 444, col2W, 182, 16, "#faf7f1", "#e8dfd2", 1.4);
  drawText(ctx, copy.insightsHeading, col2X + 22, 470, `700 13.5px ${FONT_STACK}`, accent);
  const facts = pickLocalized(typeData && typeData.fact_checks, lang, []);
  (Array.isArray(facts) ? facts : []).slice(0, 3).forEach((fact, idx) => {
    const fy = 500 + idx * 44;
    drawBox(ctx, col2X + 22, fy - 15, 22, 22, 11, accent);
    drawText(ctx, String(idx + 1), col2X + 33, fy, `700 12.5px ${FONT_STACK}`, "#ffffff", "center");
    drawWrappedLines(ctx, fact, col2X + 54, fy, col2W - 76, 2, 17.5, `500 13.5px ${FONT_STACK}`, "#2c2420");
  });

  drawBox(ctx, col2X, 638, col2W, 308, 16, "#fffcf7", "#e4d9c8", 1.4);
  drawText(ctx, copy.lifeHeading, col2X + 22, 664, `700 13.5px ${FONT_STACK}`, "#2f6f5e");
  const insights = (typeData && typeData.life_insights) || {};
  [
    [copy.workLabel, "#eef5f2", "#cce0d8", "#215a4b", pickLocalized(insights.work_style, lang)],
    [copy.relLabel, "#fdf6ec", "#ebd7b7", "#8c5c1f", pickLocalized(insights.relationship_style, lang)],
    [copy.healLabel, "#f5f4f8", "#dcd9e8", "#4c4668", pickLocalized(insights.healing_ritual, lang)],
  ].forEach(([label, tint, border, tagColor, text], idx) => {
    const ry = 678 + idx * 88;
    const rx = col2X + 20;
    const rw = col2W - 40;
    drawBox(ctx, rx, ry, rw, 80, 12, tint, border, 1.2);
    drawText(ctx, label, rx + 14, ry + 19, `700 12px ${FONT_STACK}`, tagColor);
    drawWrappedLines(ctx, text, rx + 14, ry + 38, rw - 28, 3, 17.5, `400 13px ${FONT_STACK}`, "#2c2420");
  });
}

function drawReportRightColumn(ctx, {
  col3X, col3W, code, typeData, activeFortune, compatTypeData, rivalTypeData,
  compatImg, rivalImg, petObj, petImg, petMatchScore, lang, copy,
}) {
  drawBox(ctx, col3X, 138, col3W, 358, 18, "#fbf8f1", "#e3d5be", 1.5);
  drawText(ctx, copy.fortuneReportHeading, col3X + 22, 166, `700 13.5px ${FONT_STACK}`, "#2f6f5e");
  drawGoldSeal(ctx, col3X + col3W - 32, 161, 11);

  const fhCount = drawWrappedLines(
    ctx, pickLocalized(activeFortune.headline, lang), col3X + 22, 198, col3W - 44, 2, 25, `700 19px ${SERIF_STACK}`, "#2c2420"
  );
  drawWrappedLines(
    ctx, pickLocalized(activeFortune.reading, lang), col3X + 22, 202 + fhCount * 25 + 6, col3W - 44, 5, 19.5, `400 13.5px ${FONT_STACK}`, "#475569"
  );

  drawDividerLine(ctx, col3X + 22, col3X + col3W - 22, 362, "#e8dfd2", 1.2);

  [
    [372, copy.luckyAction, pickLocalized(activeFortune.lucky_action, lang)],
    [432, copy.luckyItem, pickLocalized(activeFortune.lucky_item, lang)],
  ].forEach(([ly, label, val]) => {
    drawBox(ctx, col3X + 20, ly, col3W - 40, 52, 11, "#ffffff", "#e6ddd0", 1.2);
    drawText(ctx, label, col3X + 34, ly + 20, `700 11.5px ${FONT_STACK}`, "#6b5e54");
    drawWrappedLines(ctx, val, col3X + 34, ly + 41, col3W - 68, 1, 18, `600 14px ${FONT_STACK}`, "#1e293b");
  });

  [
    [510, "#ecfdf5", "#a7f3d0", "#047857", copy.bestMatchHeart, typeData && typeData.compatible_type, compatTypeData, compatImg],
    [598, "#fffbeb", "#fde68a", "#b45309", copy.rivalSpark, typeData && typeData.rival_type, rivalTypeData, rivalImg],
  ].forEach(([py, bg, border, tagColor, tag, pairCode, pairData, pImg]) => {
    drawBox(ctx, col3X, py, col3W, 78, 14, bg, border, 1.4);
    if (pImg) drawCoverImage(ctx, pImg, col3X + 12, py + 9, 60, 60, 12);
    const txX = pImg ? col3X + 86 : col3X + 20;
    const txW = col3W - (pImg ? 102 : 36);
    drawText(ctx, tag, txX, py + 25, `700 12px ${FONT_STACK}`, tagColor);
    const pTitle = pickLocalized(pairData && pairData.title, lang, pairCode);
    drawWrappedLines(ctx, `${pairCode} · ${pTitle}`, txX, py + 48, txW, 1, 20, `700 16px ${FONT_STACK}`, "#1e293b");
    const pAnimal = pickLocalized(pairData && pairData.animal_name, lang);
    if (pAnimal) drawWrappedLines(ctx, pAnimal, txX, py + 67, txW, 1, 16, `500 12.5px ${FONT_STACK}`, "#574b44");
  });

  drawBox(ctx, col3X, 692, col3W, 114, 16, "#f4f9f7", "#b8d8cc", 1.4);
  if (petObj) {
    if (petImg) {
      drawBox(ctx, col3X + 16, 712, 74, 74, 16, "#ffffff", "#cde2d8", 1.2);
      drawCoverImage(ctx, petImg, col3X + 18, 714, 70, 70, 14);
    }
    const px = petImg ? col3X + 104 : col3X + 20;
    const pw = col3W - (petImg ? 120 : 38);
    drawText(ctx, copy.onnxMatchLabel, px, 720, `700 12px ${FONT_STACK}`, "#2f6f5e");
    const speciesText = petObj.species === "cat" ? copy.cat : copy.dog;
    const ageText = `${petObj.age_months || 12}${lang === "ko" ? copy.ageUnit : ` ${copy.ageUnit}`}`;
    drawWrappedLines(ctx, `${petObj.display_name || "Friend"} (${petObj.mbti || code} · ${speciesText})`, px, 746, pw, 1, 20, `700 16.5px ${FONT_STACK}`, "#1e293b");
    const scoreTxt = petMatchScore !== null
      ? `${Math.round(petMatchScore * 100)}${copy.rhythmMatch}`
      : ageText;
    drawWrappedLines(ctx, `${scoreTxt} · ${ageText} · ${petObj.breed || ""}`, px, 770, pw, 1, 18, `500 13px ${FONT_STACK}`, "#475569");
    drawText(ctx, copy.localMatchNote, px, 792, `600 12px ${FONT_STACK}`, "#2f6f5e");
  } else {
    drawText(ctx, copy.onnxFallbackTitle, col3X + 20, 724, `700 13px ${FONT_STACK}`, "#2f6f5e");
    drawWrappedLines(
      ctx, copy.onnxFallbackBody, col3X + 20, 750, col3W - 40, 3, 20, `400 13.5px ${FONT_STACK}`, "#334155"
    );
  }

  drawBox(ctx, col3X, 820, col3W, 126, 16, "#24574a", "#c9a56b", 1.6);
  drawGeometricPromoBadge(ctx, col3X + col3W - 102, 841, 84);
  const promoW = col3W - 134;
  drawText(ctx, "PET MBTI · FREE ANIMAL TEST", col3X + 20, 848, `700 12px ${FONT_STACK}`, "#f3d79b");
  drawWrappedLines(ctx, copy.promoHeadline, col3X + 20, 874, promoW, 2, 22, `700 16.5px ${FONT_STACK}`, "#ffffff");
  drawWrappedLines(ctx, copy.promoSub, col3X + 20, 916, promoW, 2, 16, `500 12px ${FONT_STACK}`, "rgba(255, 253, 249, 0.88)");
}

/**
 * 1600x1000 Landscape Shareable Summary Report Sheet PNG Exporter.
 * Returns the rendered HTMLCanvasElement after triggering PNG download.
 * @param {object} options
 * @returns {Promise<HTMLCanvasElement>}
 */
export async function exportReportSheetPng({
  mbtiCode,
  typeData,
  fortune,
  axes4d,
  dateStr,
  lang,
  compatTypeData = null,
  rivalTypeData = null,
  topShelterPet = null,
  quizModeLabel = "",
}) {
  if (typeof document !== "undefined" && document.fonts?.ready) { await document.fonts.ready; }
  const W = 1600;
  const H = 1000;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  const code = String(mbtiCode || "INTJ").toUpperCase();
  const copy = getExportCopy(lang);
  const accent = (typeData && typeData.accent_hex) || "#2f6f5e";
  const safeDate = dateStr || new Date().toISOString().slice(0, 10);
  const activeFortune = fortune || (typeData && typeData.fortunes && typeData.fortunes[0]) || {};

  const petObj = topShelterPet && topShelterPet.pet ? topShelterPet.pet : topShelterPet;
  const petMatchScore =
    topShelterPet && typeof topShelterPet.matchScore === "number" ? topShelterPet.matchScore : null;

  const [mainImg, compatImg, rivalImg, petImg] = await Promise.all([
    loadPortraitWithFallback(code, typeData, 260),
    loadPortraitWithFallback(typeData && typeData.compatible_type, compatTypeData, 96),
    loadPortraitWithFallback(typeData && typeData.rival_type, rivalTypeData, 96),
    loadPetMedallion(petObj),
  ]);

  drawBotanicalSheetBase(ctx, W, H, {
    ribbonH: 10, mx: 28, my: 24, mb: 24, r1: 24, r2: 18, leafInsetX: 46, leafTopY: 42, leafBotY: H - 42,
  });
  drawReportHeader(ctx, W, { copy, safeDate, quizModeLabel });
  drawReportLeftColumn(ctx, { col1X: 56, col1W: 434, mainImg, code, typeData, axes4d, lang, copy, accent });
  drawReportCenterColumn(ctx, { col2X: 512, col2W: 584, typeData, lang, copy, accent });
  drawReportRightColumn(ctx, {
    col3X: 1118, col3W: 426, code, typeData, activeFortune, compatTypeData, rivalTypeData,
    compatImg, rivalImg, petObj, petImg, petMatchScore, lang, copy,
  });

  triggerCanvasDownload(canvas, `PetMBTI_Report_${code}_${safeDate}.png`);
  return canvas;
}


/**
 * 1080x1920 (9:16) Instagram Story / KakaoTalk Vertical Card PNG Exporter.
 * Pure Canvas 2D API, Zero-XSS safe.
 */
export async function exportStoryCardPng({
  mbtiCode,
  typeData,
  fortune,
  axes4d,
  dateStr,
  lang,
  compatTitle,
  rivalTitle,
  compatTypeData = null,
  rivalTypeData = null,
}) {
  if (typeof document !== "undefined" && document.fonts?.ready) { await document.fonts.ready; }
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  const accent = (typeData && typeData.accent_hex) || "#2f6f5e";
  const copy = getExportCopy(lang);
  const activeFortune = fortune || (typeData && typeData.fortunes && typeData.fortunes[0]) || {};

  const [mainImg, compatImg, rivalImg] = await Promise.all([
    loadPortraitWithFallback(mbtiCode, typeData, 360),
    loadPortraitWithFallback(typeData && typeData.compatible_type, compatTypeData, 96),
    loadPortraitWithFallback(typeData && typeData.rival_type, rivalTypeData, 96),
  ]);

  drawBotanicalSheetBase(ctx, W, H, {
    ribbonH: 14, mx: 48, my: 96, mb: 112, r1: 32, r2: 24, leafInsetX: 68, leafTopY: 116, leafBotY: H - 132,
  });

  // Safe top margin for Instagram Story UI
  drawText(ctx, copy.cardHeader, W / 2, 162, `700 20px ${FONT_STACK}`, "#2f6f5e", "center");
  drawText(ctx, dateStr, W / 2, 194, `500 18px ${FONT_STACK}`, "#786a60", "center");
  drawDividerLine(ctx, 96, W - 96, 218);

  // Centered portrait frame
  drawFramedPortrait(ctx, mainImg, (W - 380) / 2, 254, 380, 32, typeData && typeData.bg_tint_hex);

  // Code + Animal + Title
  drawBox(ctx, (W - 140) / 2, 668, 140, 44, 12, accent);
  drawText(ctx, String(mbtiCode).toUpperCase(), W / 2, 698, `700 24px ${FONT_STACK}`, "#fffdf9", "center");
  const titleText = pickLocalized(typeData && typeData.title, lang, mbtiCode);
  drawWrappedLines(ctx, titleText, W / 2, 764, W - 160, 1, 44, `700 40px ${SERIF_STACK}`, "#2c2420", "center");
  const quoteText = pickLocalized(typeData && typeData.share_quote, lang) || pickLocalized(typeData && typeData.tagline, lang);
  drawBox(ctx, 96, 800, W - 192, 92, 18, "#fdf7eb", "#e8d6b6", 1.4);
  drawWrappedLines(ctx, `“${quoteText}”`, W / 2, 840, W - 240, 2, 28, `600 21px ${SERIF_STACK}`, "#6c4f21", "center");

  // 4-Axis Balance Bars
  drawBox(ctx, 96, 922, W - 192, 316, 20, "#faf7f1", "#e8dfd2", 1.5);
  drawAxisBalanceRows(ctx, { axes4d, lang, accent, x: 132, y: 974, width: W - 264, rowStep: 68, fontSize: 20, cols: 1 });

  // Today's Oracle snippet
  drawBox(ctx, 96, 1268, W - 192, 224, 20, "#ffffff", "#e5e0d8", 1.5);
  drawText(ctx, copy.fortuneCardHeading || "Today's Note", 132, 1308, `700 17px ${FONT_STACK}`, "#9b7230");
  drawWrappedLines(ctx, pickLocalized(activeFortune.headline, lang), 132, 1352, W - 264, 2, 32, `700 25px ${SERIF_STACK}`, "#1e293b");
  drawWrappedLines(ctx, pickLocalized(activeFortune.reading, lang), 132, 1424, W - 264, 2, 28, `400 20px ${FONT_STACK}`, "#475569");

  // Compatibility pair
  const chipW = (W - 192 - 20) / 2;
  const compY = 1524;
  [
    [96, "#ecfdf5", "#a7f3d0", "#047857", copy.bestMatch, typeData.compatible_type,
      compatTitle || pickLocalized(compatTypeData && compatTypeData.title, lang, typeData.compatible_type), compatImg],
    [96 + chipW + 20, "#fffbeb", "#fde68a", "#b45309", copy.rival, typeData.rival_type,
      rivalTitle || pickLocalized(rivalTypeData && rivalTypeData.title, lang, typeData.rival_type), rivalImg],
  ].forEach(([cx, bg, border, tagColor, tagText, pairCode, title, portraitImg]) => {
    drawBox(ctx, cx, compY, chipW, 112, 18, bg, border, 1.5);
    if (portraitImg) drawCoverImage(ctx, portraitImg, cx + 16, compY + 20, 72, 72, 14);
    const textX = portraitImg ? cx + 104 : cx + 22;
    drawText(ctx, tagText, textX, compY + 42, `700 16px ${FONT_STACK}`, tagColor);
    drawWrappedLines(ctx, `${pairCode} · ${title}`, textX, compY + 78, chipW - 120, 1, 24, `700 21px ${FONT_STACK}`, "#1e293b");
  });

  drawText(ctx, copy.cardFooter, W / 2, H - 64, `700 19px ${FONT_STACK}`, "#2f6f5e", "center");
  return triggerCanvasDownload(canvas, `pet-mbti-story-${String(mbtiCode).toLowerCase()}-${dateStr}.png`);
}
