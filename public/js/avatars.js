/**
 * Bespoke minimalist editorial SVG animal portraits for Pet-MBTI Oracle.
 * Zero external dependencies; every returned <svg> string includes xmlns and
 * explicit dimensions so it serializes cleanly to data:image/svg+xml for Canvas PNG export.
 */

let uidCounter = 0;

function nextUid(prefix) {
  uidCounter += 1;
  return `${prefix}-${uidCounter}`;
}

function escapeAttr(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Palette definitions for all 16 Animal MBTI archetypes.
 */
export const AVATAR_PALETTES = {
  INTJ: {
    code: "INTJ",
    species: "cat",
    label: "Black Longhair Cat",
    bg: "#eef2f6",
    ring: "#cbd5e1",
    accent: "#334155",
    primary: "#272b36",
    secondary: "#3d4354",
    earInner: "#64748b",
    eye: "#f59e0b",
    detail: "#eab308",
  },
  INTP: {
    code: "INTP",
    species: "cat",
    label: "Russian Blue Cat",
    bg: "#eef2f6",
    ring: "#cbd5e1",
    accent: "#475569",
    primary: "#6c7a8e",
    secondary: "#8d9bb0",
    earInner: "#c4b5c9",
    eye: "#10b981",
    detail: "#94a3b8",
  },
  ENTJ: {
    code: "ENTJ",
    species: "dog",
    label: "German Shepherd",
    bg: "#eff6ff",
    ring: "#bfdbfe",
    accent: "#1d4ed8",
    primary: "#c2864b",
    secondary: "#342a24",
    earInner: "#7c573c",
    eye: "#29201b",
    detail: "#f59e0b",
  },
  ENTP: {
    code: "ENTP",
    species: "cat",
    label: "Tuxedo Cat",
    bg: "#f0fdfa",
    ring: "#99f6e4",
    accent: "#0f766e",
    primary: "#252932",
    secondary: "#ffffff",
    earInner: "#e2a8b4",
    eye: "#14b8a6",
    detail: "#0d9488",
  },
  INFJ: {
    code: "INFJ",
    species: "cat",
    label: "Siamese Cat",
    bg: "#f5f3ff",
    ring: "#ddd6fe",
    accent: "#6d28d9",
    primary: "#f3e7d3",
    secondary: "#5b463a",
    earInner: "#8b6f5e",
    eye: "#2563eb",
    detail: "#8b5cf6",
  },
  INFP: {
    code: "INFP",
    species: "cat",
    label: "Calico Cat",
    bg: "#fff7ed",
    ring: "#fed7aa",
    accent: "#c2410c",
    primary: "#fbf6ef",
    secondary: "#d97736",
    patchDark: "#3a3638",
    earInner: "#f3b5b5",
    eye: "#6b4c35",
    detail: "#ea580c",
  },
  ENFJ: {
    code: "ENFJ",
    species: "dog",
    label: "Golden Retriever",
    bg: "#fffbeb",
    ring: "#fde68a",
    accent: "#b45309",
    primary: "#e2a94f",
    secondary: "#f6d38b",
    earInner: "#c4842f",
    eye: "#3d2817",
    detail: "#d97706",
  },
  ENFP: {
    code: "ENFP",
    species: "dog",
    label: "Welsh Corgi",
    bg: "#fffbeb",
    ring: "#fcd34d",
    accent: "#d97706",
    primary: "#e0843c",
    secondary: "#fffaf2",
    earInner: "#f5b8a8",
    eye: "#3b2517",
    detail: "#f59e0b",
  },
  ISTJ: {
    code: "ISTJ",
    species: "dog",
    label: "Shiba Inu",
    bg: "#fff7ed",
    ring: "#fdba74",
    accent: "#9a3412",
    primary: "#ce7237",
    secondary: "#fbf2e3",
    earInner: "#e6b49c",
    eye: "#2c1e16",
    detail: "#b45309",
  },
  ISFJ: {
    code: "ISFJ",
    species: "dog",
    label: "Shih Tzu",
    bg: "#fdf2f8",
    ring: "#fbcfe8",
    accent: "#9d174d",
    primary: "#f7efe4",
    secondary: "#9c7456",
    earInner: "#b88d6e",
    eye: "#2b1f1a",
    detail: "#be185d",
  },
  ESTJ: {
    code: "ESTJ",
    species: "dog",
    label: "Border Collie",
    bg: "#eff6ff",
    ring: "#bfdbfe",
    accent: "#1e40af",
    primary: "#2a2f3a",
    secondary: "#ffffff",
    earInner: "#525b6e",
    eye: "#3b281c",
    detail: "#2563eb",
  },
  ESFJ: {
    code: "ESFJ",
    species: "dog",
    label: "Beagle",
    bg: "#fef2f2",
    ring: "#fecaca",
    accent: "#b91c1c",
    primary: "#c98349",
    secondary: "#fffaf4",
    earDark: "#453024",
    earInner: "#754f38",
    eye: "#3a2418",
    detail: "#dc2626",
  },
  ISTP: {
    code: "ISTP",
    species: "cat",
    label: "Tabby Shorthair Cat",
    bg: "#f7fee7",
    ring: "#d9f99d",
    accent: "#3f6212",
    primary: "#9ba092",
    secondary: "#5b6154",
    earInner: "#d4a8a5",
    eye: "#65a30d",
    detail: "#4d7c0f",
  },
  ISFP: {
    code: "ISFP",
    species: "cat",
    label: "Cream Persian Cat",
    bg: "#fefce8",
    ring: "#fef08a",
    accent: "#a16207",
    primary: "#f3e2c3",
    secondary: "#fff7e8",
    earInner: "#e6b8a2",
    eye: "#b45309",
    detail: "#ca8a04",
  },
  ESTP: {
    code: "ESTP",
    species: "dog",
    label: "Jack Russell Terrier",
    bg: "#f0f9ff",
    ring: "#bae6fd",
    accent: "#0369a1",
    primary: "#faf8f5",
    secondary: "#b86431",
    earInner: "#d99268",
    eye: "#2a1e17",
    detail: "#0284c7",
  },
  ESFP: {
    code: "ESFP",
    species: "cat",
    label: "Orange Ginger Cat",
    bg: "#fff7ed",
    ring: "#fed7aa",
    accent: "#ea580c",
    primary: "#ef9442",
    secondary: "#c96218",
    earInner: "#f5b8a4",
    eye: "#3b2517",
    detail: "#f97316",
  },
};

/* ==================== Shared SVG Medallion & Geometry Helpers ==================== */

function wrapMedallion(innerMarkup, palette, size, ariaLabel, clipId) {
  const s = Number(size) || 160;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="${s}" height="${s}" role="img" aria-label="${escapeAttr(ariaLabel)}">
  <defs>
    <clipPath id="${clipId}">
      <circle cx="80" cy="80" r="74"/>
    </clipPath>
  </defs>
  <circle cx="80" cy="80" r="76" fill="${palette.ring}"/>
  <circle cx="80" cy="80" r="74" fill="${palette.bg}"/>
  <circle cx="114" cy="44" r="32" fill="#ffffff" fill-opacity="0.55" clip-path="url(#${clipId})"/>
  <g clip-path="url(#${clipId})">
    ${innerMarkup}
  </g>
</svg>`;
}

function svgShoulders(fill, xPad = 40, topY = 116) {
  const c1x = xPad + 4;
  const c1y = topY + 10;
  const c2x = xPad + (xPad <= 38 ? 18 : xPad === 44 ? 14 : 16);
  return `<path d="M${xPad} 160 C${c1x} ${c1y} ${c2x} ${topY} 80 ${topY} C${160 - c2x} ${topY} ${160 - c1x} ${c1y} ${160 - xPad} 160 Z" fill="${fill}"/>`;
}

function svgPointedEars({
  leftFill,
  rightFill = leftFill,
  innerFill,
  innerOpacity = 1,
  outerBase = [46, 72],
  outerTip = [38, 30],
  outerMid = [70, 52],
  innerBase = [49, 66],
  innerTip = [44, 39],
  innerMid = [65, 54],
}) {
  const opacityAttr = innerOpacity < 1 ? ` opacity="${innerOpacity}"` : "";
  return `
    <polygon points="${outerBase[0]},${outerBase[1]} ${outerTip[0]},${outerTip[1]} ${outerMid[0]},${outerMid[1]}" fill="${leftFill}"/>
    <polygon points="${160 - outerBase[0]},${outerBase[1]} ${160 - outerTip[0]},${outerTip[1]} ${160 - outerMid[0]},${outerMid[1]}" fill="${rightFill}"/>
    <polygon points="${innerBase[0]},${innerBase[1]} ${innerTip[0]},${innerTip[1]} ${innerMid[0]},${innerMid[1]}" fill="${innerFill}"${opacityAttr}/>
    <polygon points="${160 - innerBase[0]},${innerBase[1]} ${160 - innerTip[0]},${innerTip[1]} ${160 - innerMid[0]},${innerMid[1]}" fill="${innerFill}"${opacityAttr}/>`;
}

function svgRoundEyes({
  dx = 16,
  y = 79,
  r = 5.2,
  fill,
  pupilR = 0,
  pupilFill = "#0f172a",
  highlightR = 1.8,
  hx = 1.8,
  hy = -1.8,
}) {
  const lx = 80 - dx;
  const rx = 80 + dx;
  const pupils = pupilR > 0
    ? `<circle cx="${lx}" cy="${y}" r="${pupilR}" fill="${pupilFill}"/>
       <circle cx="${rx}" cy="${y}" r="${pupilR}" fill="${pupilFill}"/>`
    : "";
  const highlights = highlightR > 0
    ? `<circle cx="${lx + hx}" cy="${y + hy}" r="${highlightR}" fill="#ffffff"/>
       <circle cx="${rx + hx}" cy="${y + hy}" r="${highlightR}" fill="#ffffff"/>`
    : "";
  return `
    <circle cx="${lx}" cy="${y}" r="${r}" fill="${fill}"/>
    <circle cx="${rx}" cy="${y}" r="${r}" fill="${fill}"/>
    ${pupils}
    ${highlights}`;
}

function svgCollar({ color, y = 120, xPad = 56, curveY = 129, width = 5.5, charm = "" }) {
  return `
    <path d="M${xPad} ${y} Q80 ${curveY} ${160 - xPad} ${y}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>
    ${charm}`;
}

function svgCatWhiskers(color = "#94a3b8", y = 94) {
  return `
    <g stroke="${color}" stroke-width="1.6" stroke-linecap="round" opacity="0.72">
      <line x1="48" y1="${y - 2}" x2="26" y2="${y - 6}"/>
      <line x1="47" y1="${y + 3}" x2="25" y2="${y + 4}"/>
      <line x1="112" y1="${y - 2}" x2="134" y2="${y - 6}"/>
      <line x1="113" y1="${y + 3}" x2="135" y2="${y + 4}"/>
    </g>`;
}

function svgCatNoseAndMouth({ noseY = 91, noseHalfW = 4, noseH = 4.5, noseFill, mouthPath, strokeColor, strokeWidth = 1.8 }) {
  return `
    <polygon points="80,${noseY} ${80 - noseHalfW},${noseY + noseH} ${80 + noseHalfW},${noseY + noseH}" fill="${noseFill}"/>
    <path d="${mouthPath}" fill="none" stroke="${strokeColor}" stroke-width="${strokeWidth}" stroke-linecap="round"/>`;
}

function svgForeheadTabbyM(color, yTop = 54, yDip = 64, yMid = 56, width = 3) {
  return `<path d="M71 ${yTop} L75 ${yDip} L80 ${yMid} L85 ${yDip} L89 ${yTop}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

/* ==================== 16 Bespoke MBTI Archetype Renderers ==================== */

function renderIntj(p) {
  return `
    ${svgShoulders(p.primary, 40, 116)}
    <path d="M56 126 Q80 144 104 126 L96 146 Q80 152 64 146 Z" fill="${p.secondary}"/>
    ${svgPointedEars({ leftFill: p.primary, innerFill: p.earInner, innerOpacity: 0.55 })}
    <ellipse cx="80" cy="84" rx="40" ry="34" fill="${p.primary}"/>
    <path d="M36 86 Q44 98 54 96 L46 104 Q38 98 36 86 Z" fill="${p.primary}"/>
    <path d="M124 86 Q116 98 106 96 L114 104 Q122 98 124 86 Z" fill="${p.primary}"/>
    <path d="M46 66 Q80 56 114 66" fill="none" stroke="${p.secondary}" stroke-width="2" opacity="0.5"/>
    <ellipse cx="64" cy="82" rx="7.5" ry="6.5" fill="${p.eye}"/>
    <ellipse cx="96" cy="82" rx="7.5" ry="6.5" fill="${p.eye}"/>
    <rect x="62.5" y="77" width="3" height="10" rx="1.5" fill="#0f172a"/>
    <rect x="94.5" y="77" width="3" height="10" rx="1.5" fill="#0f172a"/>
    <path d="M55 77 L73 79" stroke="${p.primary}" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M105 77 L87 79" stroke="${p.primary}" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="64" cy="82" r="11.5" fill="none" stroke="#e2e8f0" stroke-width="1.9"/>
    <circle cx="96" cy="82" r="11.5" fill="none" stroke="#e2e8f0" stroke-width="1.9"/>
    <line x1="75.5" y1="82" x2="84.5" y2="82" stroke="#e2e8f0" stroke-width="1.9"/>
    ${svgCatNoseAndMouth({ noseHalfW: 4.5, noseFill: "#cbd5e1", mouthPath: "M74 100 Q80 103 86 100", strokeColor: "#cbd5e1" })}
    ${svgCatWhiskers("#94a3b8", 95)}
    ${svgCollar({
      color: p.accent,
      curveY: 130,
      charm: `<path d="M81 128 A5 5 0 1 1 77 136 A3.8 3.8 0 1 0 81 128 Z" fill="${p.detail}"/>`,
    })}`;
}

function renderIntp(p) {
  return `
    ${svgShoulders(p.primary, 44, 118)}
    ${svgPointedEars({
      leftFill: p.primary,
      innerFill: p.earInner,
      innerOpacity: 0.65,
      outerBase: [46, 74],
      outerTip: [34, 26],
      outerMid: [70, 54],
      innerBase: [49, 68],
      innerTip: [41, 36],
      innerMid: [65, 55],
    })}
    <path d="M44 74 C44 54 60 48 80 48 C100 48 116 54 116 74 C116 96 98 116 80 116 C62 116 44 96 44 74 Z" fill="${p.primary}"/>
    <path d="M62 104 Q80 115 98 104 Q92 92 80 92 Q68 92 62 104 Z" fill="${p.secondary}" opacity="0.55"/>
    <ellipse cx="64" cy="81" rx="8" ry="7" fill="${p.eye}"/>
    <ellipse cx="96" cy="81" rx="8" ry="7" fill="${p.eye}"/>
    <ellipse cx="64" cy="81" rx="3" ry="5.5" fill="#0f172a"/>
    <ellipse cx="96" cy="81" rx="3" ry="5.5" fill="#0f172a"/>
    <circle cx="66.5" cy="78.5" r="2" fill="#ffffff"/>
    <circle cx="98.5" cy="78.5" r="2" fill="#ffffff"/>
    ${svgCatNoseAndMouth({ noseHalfW: 4.5, noseFill: "#475569", mouthPath: "M74 100 Q80 104 86 99", strokeColor: "#334155" })}
    ${svgCatWhiskers("#cbd5e1", 96)}
    ${svgCollar({
      color: p.accent,
      y: 121,
      xPad: 58,
      curveY: 130,
      width: 5,
      charm: `<polygon points="80,126 85,133 80,140 75,133" fill="#e2e8f0" stroke="${p.accent}" stroke-width="1.4"/>`,
    })}`;
}

function renderEntj(p) {
  return `
    ${svgShoulders(p.primary, 38, 116)}
    <path d="M54 122 L80 144 L106 122 L100 116 L60 116 Z" fill="${p.accent}"/>
    ${svgPointedEars({
      leftFill: p.secondary,
      innerFill: p.primary,
      outerBase: [48, 68],
      outerTip: [42, 22],
      outerMid: [72, 50],
      innerBase: [52, 63],
      innerTip: [48, 32],
      innerMid: [68, 51],
    })}
    <path d="M44 78 C44 54 60 46 80 46 C100 46 116 54 116 78 C116 102 100 118 80 118 C60 118 44 102 44 78 Z" fill="${p.primary}"/>
    <path d="M58 50 Q80 45 102 50 L96 70 Q80 62 64 70 Z" fill="${p.secondary}"/>
    <path d="M62 88 C62 78 98 78 98 88 C98 106 90 115 80 115 C70 115 62 106 62 88 Z" fill="${p.secondary}"/>
    <path d="M56 71 Q64 67 71 70" fill="none" stroke="${p.secondary}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M104 71 Q96 67 89 70" fill="none" stroke="${p.secondary}" stroke-width="2.6" stroke-linecap="round"/>
    ${svgRoundEyes({ r: 5, fill: p.eye, highlightR: 1.7 })}
    <ellipse cx="80" cy="92" rx="8.5" ry="6" fill="#181210"/>
    <path d="M72 102 Q80 107 88 102" fill="none" stroke="#d6b48c" stroke-width="2" stroke-linecap="round"/>
    <circle cx="80" cy="133" r="5.5" fill="${p.detail}"/>`;
}

function renderEntp(p) {
  return `
    ${svgShoulders(p.primary, 40, 116)}
    <path d="M64 118 L80 156 L96 118 Z" fill="${p.secondary}"/>
    ${svgPointedEars({
      leftFill: p.primary,
      innerFill: p.earInner,
      outerMid: [70, 54],
      innerMid: [65, 55],
    })}
    <ellipse cx="80" cy="84" rx="38" ry="33" fill="${p.primary}"/>
    <path d="M80 68 C73 84 52 84 48 96 C54 110 66 117 80 117 C94 117 106 110 112 96 C108 84 87 84 80 68 Z" fill="${p.secondary}"/>
    ${svgRoundEyes({ y: 80, r: 7.5, fill: p.eye, pupilR: 4, highlightR: 2.1, hx: 2.5, hy: -2.5 })}
    ${svgCatNoseAndMouth({ noseHalfW: 4.5, noseFill: "#ec8fa4", mouthPath: "M72 100 Q80 106 89 99", strokeColor: "#1e293b", strokeWidth: 2 })}
    ${svgCatWhiskers("#64748b", 95)}
    <polygon points="80,126 65,119 65,133" fill="${p.detail}"/>
    <polygon points="80,126 95,119 95,133" fill="${p.detail}"/>
    <circle cx="80" cy="126" r="4.2" fill="${p.accent}"/>`;
}

function renderInfj(p) {
  return `
    ${svgShoulders(p.primary, 44, 118)}
    ${svgPointedEars({
      leftFill: p.secondary,
      innerFill: p.earInner,
      outerBase: [46, 74],
      outerTip: [36, 28],
      outerMid: [70, 54],
      innerBase: [49, 68],
      innerTip: [42, 38],
      innerMid: [65, 55],
    })}
    <path d="M44 78 C44 54 60 48 80 48 C100 48 116 54 116 78 C116 100 98 117 80 117 C62 117 44 100 44 78 Z" fill="${p.primary}"/>
    <ellipse cx="80" cy="87" rx="26" ry="20" fill="${p.secondary}" opacity="0.88"/>
    <ellipse cx="64" cy="82" rx="7.5" ry="5.5" fill="${p.eye}"/>
    <ellipse cx="96" cy="82" rx="7.5" ry="5.5" fill="${p.eye}"/>
    <ellipse cx="64" cy="82" rx="3" ry="4.5" fill="#0f172a"/>
    <ellipse cx="96" cy="82" rx="3" ry="4.5" fill="#0f172a"/>
    <circle cx="66" cy="80" r="1.8" fill="#ffffff"/>
    <circle cx="98" cy="80" r="1.8" fill="#ffffff"/>
    ${svgCatNoseAndMouth({ noseH: 4, noseFill: "#3a2a22", mouthPath: "M74 99 Q80 103 86 99", strokeColor: "#e9dcc8", strokeWidth: 1.7 })}
    ${svgCatWhiskers("#a89482", 95)}
    ${svgCollar({
      color: p.accent,
      y: 121,
      xPad: 58,
      curveY: 130,
      width: 4.5,
      charm: `<circle cx="80" cy="130" r="4.5" fill="#ede9fe" stroke="${p.accent}" stroke-width="1.6"/>`,
    })}`;
}

function renderInfp(p) {
  return `
    ${svgShoulders(p.primary, 40, 116)}
    <path d="M44 134 Q60 124 66 160 L40 160 Z" fill="${p.secondary}"/>
    <path d="M100 124 Q114 130 118 160 L96 160 Z" fill="${p.patchDark}"/>
    ${svgPointedEars({
      leftFill: p.secondary,
      rightFill: p.patchDark,
      innerFill: p.earInner,
      outerTip: [38, 32],
      outerMid: [70, 54],
      innerTip: [44, 41],
      innerMid: [65, 55],
    })}
    <ellipse cx="80" cy="84" rx="38" ry="33" fill="${p.primary}"/>
    <path d="M43 78 C43 57 60 51 74 52 C74 68 62 79 44 82 Z" fill="${p.secondary}"/>
    <path d="M117 82 C117 59 102 52 88 53 C90 69 101 82 116 88 Z" fill="${p.patchDark}"/>
    <ellipse cx="53" cy="94" rx="6" ry="3.5" fill="#fca5a5" opacity="0.45"/>
    <ellipse cx="107" cy="94" rx="6" ry="3.5" fill="#fca5a5" opacity="0.45"/>
    ${svgRoundEyes({ y: 83, r: 5.5, fill: p.eye, highlightR: 1.9, hx: 2, hy: -2 })}
    ${svgCatNoseAndMouth({ noseH: 4, noseFill: "#f09494", mouthPath: "M73 99 Q76.5 103 80 99 Q83.5 103 87 99", strokeColor: "#574338" })}
    ${svgCatWhiskers("#a89f96", 95)}
    ${svgCollar({
      color: p.accent,
      width: 5,
      charm: `<circle cx="80" cy="130" r="4.8" fill="#fed7aa" stroke="${p.accent}" stroke-width="1.6"/>`,
    })}`;
}

function renderEnfj(p) {
  return `
    ${svgShoulders(p.primary, 36, 114)}
    <path d="M60 118 Q80 144 100 118 Z" fill="${p.secondary}"/>
    <ellipse cx="40" cy="88" rx="15" ry="26" transform="rotate(14 40 88)" fill="${p.earInner}"/>
    <ellipse cx="120" cy="88" rx="15" ry="26" transform="rotate(-14 120 88)" fill="${p.earInner}"/>
    <ellipse cx="80" cy="82" rx="37" ry="35" fill="${p.primary}"/>
    <ellipse cx="80" cy="96" rx="22" ry="17" fill="${p.secondary}"/>
    <path d="M57 70 Q64 66 70 70" fill="none" stroke="#a16207" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M103 70 Q96 66 90 70" fill="none" stroke="#a16207" stroke-width="2.2" stroke-linecap="round"/>
    ${svgRoundEyes({ r: 5.2, fill: p.eye, highlightR: 1.9, hx: 2, hy: -2 })}
    <ellipse cx="80" cy="91" rx="8.5" ry="6" fill="#2c1d13"/>
    <path d="M71 99 Q80 107 89 99" fill="none" stroke="#452c1b" stroke-width="2.1" stroke-linecap="round"/>
    <path d="M76 103 Q80 111 84 103 Z" fill="#f47280"/>
    ${svgCollar({
      color: p.accent,
      xPad: 54,
      curveY: 131,
      width: 6,
      charm: `<path d="M80 138 C74 133 73 128 77 127 C79 126.5 80 128.5 80 128.5 C80 128.5 81 126.5 83 127 C87 128 86 133 80 138 Z" fill="#fde68a"/>`,
    })}`;
}

function renderEnfp(p) {
  return `
    <path d="M36 160 C42 124 56 114 80 114 C104 114 118 124 124 160 Z" fill="${p.primary}"/>
    <path d="M52 118 Q80 152 108 118 Q98 112 80 114 Q62 112 52 118 Z" fill="${p.secondary}"/>
    <ellipse cx="44" cy="46" rx="15" ry="26" transform="rotate(-24 44 46)" fill="${p.primary}"/>
    <ellipse cx="116" cy="46" rx="15" ry="26" transform="rotate(24 116 46)" fill="${p.primary}"/>
    <ellipse cx="45" cy="48" rx="9" ry="18" transform="rotate(-24 45 48)" fill="${p.earInner}"/>
    <ellipse cx="115" cy="48" rx="9" ry="18" transform="rotate(24 115 48)" fill="${p.earInner}"/>
    <ellipse cx="80" cy="84" rx="38" ry="33" fill="${p.primary}"/>
    <path d="M74 52 L86 52 L92 84 C102 88 106 98 98 109 C92 116 68 116 62 109 C54 98 58 88 68 84 Z" fill="${p.secondary}"/>
    ${svgRoundEyes({ dx: 18, y: 80, r: 5.3, fill: p.eye, highlightR: 1.9, hx: 2, hy: -2 })}
    <ellipse cx="80" cy="91" rx="7.5" ry="5.5" fill="#2c1b12"/>
    <path d="M70 98 Q80 108 90 98" fill="none" stroke="#3b2517" stroke-width="2.1" stroke-linecap="round"/>
    <path d="M76 102 Q80 110 84 102 Z" fill="#fb7185"/>
    ${svgCollar({
      color: p.accent,
      xPad: 55,
      curveY: 130,
      charm: `<circle cx="80" cy="130" r="4.5" fill="#fef08a"/>`,
    })}`;
}

function renderIstj(p) {
  return `
    ${svgShoulders(p.primary, 40, 116)}
    <path d="M58 120 Q80 146 102 120 Z" fill="${p.secondary}"/>
    ${svgPointedEars({
      leftFill: p.primary,
      innerFill: p.secondary,
      outerTip: [40, 34],
      outerMid: [68, 54],
      innerTip: [45, 42],
      innerMid: [63, 55],
    })}
    <ellipse cx="80" cy="85" rx="39" ry="33" fill="${p.primary}"/>
    <path d="M44 92 C48 80 62 82 72 86 C76 80 84 80 88 86 C98 82 112 80 116 92 C112 110 96 118 80 118 C64 118 48 110 44 92 Z" fill="${p.secondary}"/>
    <ellipse cx="64" cy="70" rx="4.5" ry="2.6" fill="${p.secondary}"/>
    <ellipse cx="96" cy="70" rx="4.5" ry="2.6" fill="${p.secondary}"/>
    ${svgRoundEyes({ dx: 17, y: 80, r: 4.6, fill: p.eye, highlightR: 1.6, hx: 1.5, hy: -1.5 })}
    <ellipse cx="80" cy="91" rx="7" ry="5" fill="#231812"/>
    <path d="M73 99 Q80 103 87 99" fill="none" stroke="#3b2619" stroke-width="2" stroke-linecap="round"/>
    ${svgCollar({
      color: p.accent,
      y: 121,
      curveY: 130,
      charm: `<rect x="75" y="126" width="10" height="8" rx="2" fill="#fed7aa" stroke="${p.accent}" stroke-width="1.3"/>`,
    })}`;
}

function renderIsfj(p) {
  return `
    ${svgShoulders(p.primary, 38, 116)}
    <circle cx="38" cy="82" r="16" fill="${p.secondary}"/>
    <circle cx="42" cy="98" r="14" fill="${p.secondary}"/>
    <circle cx="122" cy="82" r="16" fill="${p.secondary}"/>
    <circle cx="118" cy="98" r="14" fill="${p.secondary}"/>
    <ellipse cx="80" cy="82" rx="36" ry="33" fill="${p.primary}"/>
    <path d="M46 72 C50 52 64 49 74 52 C70 64 60 72 46 76 Z" fill="${p.secondary}"/>
    <path d="M114 72 C110 52 96 49 86 52 C90 64 100 72 114 76 Z" fill="${p.secondary}"/>
    <ellipse cx="64" cy="96" rx="16" ry="13" fill="#fffaf4"/>
    <ellipse cx="96" cy="96" rx="16" ry="13" fill="#fffaf4"/>
    <ellipse cx="80" cy="100" rx="17" ry="13" fill="#fffaf4"/>
    ${svgRoundEyes({ y: 80, r: 5.3, fill: p.eye, highlightR: 1.9, hx: 2, hy: -2 })}
    <ellipse cx="80" cy="91" rx="6.5" ry="4.5" fill="#2b1f1a"/>
    <path d="M74 99 Q80 103 86 99" fill="none" stroke="#6b4e3d" stroke-width="1.9" stroke-linecap="round"/>
    ${svgCollar({
      color: p.accent,
      charm: `<circle cx="80" cy="126" r="4.5" fill="${p.detail}"/>
              <polygon points="80,126 70,134 74,122" fill="${p.detail}"/>
              <polygon points="80,126 90,134 86,122" fill="${p.detail}"/>`,
    })}`;
}

function renderEstj(p) {
  return `
    ${svgShoulders(p.primary, 38, 116)}
    <path d="M60 118 Q80 150 100 118 Z" fill="${p.secondary}"/>
    <path d="M46 66 L36 38 Q48 34 62 46 L68 56 Z" fill="${p.primary}"/>
    <path d="M114 66 L124 38 Q112 34 98 46 L92 56 Z" fill="${p.primary}"/>
    <path d="M45 78 C45 54 60 46 80 46 C100 46 115 54 115 78 C115 102 99 118 80 118 C61 118 45 102 45 78 Z" fill="${p.primary}"/>
    <path d="M74 47 L86 47 L89 82 C98 86 102 96 96 109 C90 116 70 116 64 109 C58 96 62 86 71 82 Z" fill="${p.secondary}"/>
    ${svgRoundEyes({ dx: 17, y: 79, r: 5, fill: "#f59e0b", pupilR: 2.8, pupilFill: "#18181b", highlightR: 1.5, hx: 1.5, hy: -1.5 })}
    <ellipse cx="80" cy="92" rx="7.5" ry="5.5" fill="#18181b"/>
    <path d="M73 101 Q80 105 87 101" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round"/>
    <path d="M55 120 L80 139 L105 120 Q80 125 55 120 Z" fill="${p.accent}"/>`;
}

function renderEsfj(p) {
  return `
    ${svgShoulders(p.secondary, 38, 116)}
    <path d="M40 132 Q54 122 58 160 L38 160 Z" fill="${p.earDark}"/>
    <path d="M120 132 Q106 122 102 160 L122 160 Z" fill="${p.primary}"/>
    <ellipse cx="39" cy="92" rx="15" ry="29" transform="rotate(8 39 92)" fill="${p.earDark}"/>
    <ellipse cx="121" cy="92" rx="15" ry="29" transform="rotate(-8 121 92)" fill="${p.earDark}"/>
    <ellipse cx="80" cy="82" rx="35" ry="34" fill="${p.primary}"/>
    <path d="M74 49 L86 49 L90 82 C102 86 106 98 98 110 C90 117 70 117 62 110 C54 98 58 86 70 82 Z" fill="${p.secondary}"/>
    ${svgRoundEyes({ y: 79, r: 5.5, fill: p.eye, highlightR: 2, hx: 2, hy: -2 })}
    <ellipse cx="80" cy="91" rx="8.2" ry="5.8" fill="#231610"/>
    <path d="M71 99 Q80 107 89 99" fill="none" stroke="#452b1c" stroke-width="2" stroke-linecap="round"/>
    ${svgCollar({
      color: p.accent,
      xPad: 55,
      curveY: 130,
      width: 6,
      charm: `<circle cx="80" cy="131" r="4.5" fill="#fde047"/>`,
    })}`;
}

function renderIstp(p) {
  return `
    ${svgShoulders(p.primary, 42, 116)}
    ${svgPointedEars({
      leftFill: p.primary,
      innerFill: p.earInner,
      outerMid: [70, 54],
      innerTip: [44, 40],
      innerMid: [65, 55],
    })}
    <ellipse cx="80" cy="84" rx="38" ry="33" fill="${p.primary}"/>
    ${svgForeheadTabbyM(p.secondary, 54, 65, 57, 3)}
    <line x1="46" y1="84" x2="56" y2="86" stroke="${p.secondary}" stroke-width="2.6" stroke-linecap="round"/>
    <line x1="47" y1="91" x2="57" y2="92" stroke="${p.secondary}" stroke-width="2.4" stroke-linecap="round"/>
    <line x1="114" y1="84" x2="104" y2="86" stroke="${p.secondary}" stroke-width="2.6" stroke-linecap="round"/>
    <line x1="113" y1="91" x2="103" y2="92" stroke="${p.secondary}" stroke-width="2.4" stroke-linecap="round"/>
    <ellipse cx="64" cy="82" rx="7" ry="6" fill="${p.eye}"/>
    <ellipse cx="96" cy="82" rx="7" ry="6" fill="${p.eye}"/>
    <ellipse cx="64" cy="82" rx="2.8" ry="5" fill="#18181b"/>
    <ellipse cx="96" cy="82" rx="2.8" ry="5" fill="#18181b"/>
    <path d="M55 77 L73 78" stroke="${p.primary}" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M105 77 L87 78" stroke="${p.primary}" stroke-width="3.6" stroke-linecap="round"/>
    ${svgCatNoseAndMouth({ noseH: 4, noseFill: "#7c5652", mouthPath: "M74 100 L86 100", strokeColor: "#3f4439", strokeWidth: 1.9 })}
    ${svgCatWhiskers("#4b5245", 95)}
    ${svgCollar({ color: p.accent })}`;
}

function renderIsfp(p) {
  return `
    ${svgShoulders(p.primary, 36, 114)}
    <ellipse cx="80" cy="126" rx="34" ry="18" fill="${p.secondary}"/>
    <ellipse cx="44" cy="60" rx="11" ry="13" transform="rotate(-24 44 60)" fill="${p.primary}"/>
    <ellipse cx="116" cy="60" rx="11" ry="13" transform="rotate(24 116 60)" fill="${p.primary}"/>
    <ellipse cx="45" cy="61" rx="6" ry="7.5" transform="rotate(-24 45 61)" fill="${p.earInner}"/>
    <ellipse cx="115" cy="61" rx="6" ry="7.5" transform="rotate(24 115 61)" fill="${p.earInner}"/>
    <ellipse cx="80" cy="84" rx="42" ry="33" fill="${p.primary}"/>
    <circle cx="52" cy="95" r="14" fill="${p.secondary}"/>
    <circle cx="108" cy="95" r="14" fill="${p.secondary}"/>
    <ellipse cx="80" cy="95" rx="22" ry="16" fill="${p.secondary}"/>
    ${svgRoundEyes({ dx: 17, y: 82, r: 7.2, fill: p.eye, pupilR: 3.8, pupilFill: "#1c1917", highlightR: 2.2, hx: 2.5, hy: -2.5 })}
    ${svgCatNoseAndMouth({ noseY: 89, noseHalfW: 3.5, noseH: 4, noseFill: "#e5989b", mouthPath: "M74 96 Q77 100 80 96 Q83 100 86 96", strokeColor: "#8c6d51", strokeWidth: 1.7 })}
    ${svgCatWhiskers("#b59f82", 94)}
    ${svgCollar({
      color: p.accent,
      width: 4.8,
      charm: `<circle cx="80" cy="130" r="5" fill="#facc15" stroke="#a16207" stroke-width="1.3"/>`,
    })}`;
}

function renderEstp(p) {
  return `
    ${svgShoulders(p.primary, 40, 116)}
    <path d="M54 120 L80 143 L106 120 Q80 126 54 120 Z" fill="${p.detail}"/>
    <polygon points="48,66 32,44 66,48" fill="${p.secondary}"/>
    <polygon points="112,66 128,44 94,48" fill="${p.secondary}"/>
    <path d="M46 78 C46 54 60 47 80 47 C100 47 114 54 114 78 C114 102 98 117 80 117 C62 117 46 102 46 78 Z" fill="${p.primary}"/>
    <ellipse cx="62" cy="77" rx="16" ry="15" fill="${p.secondary}"/>
    ${svgRoundEyes({ dx: 17, y: 79, r: 5, fill: p.eye, highlightR: 1.8 })}
    <ellipse cx="80" cy="91" rx="7.5" ry="5.5" fill="#1e1b18"/>
    <path d="M70 98 Q80 107 90 98" fill="none" stroke="#334155" stroke-width="2.1" stroke-linecap="round"/>
    <path d="M77 102 Q80 109 83 102 Z" fill="#fb7185"/>`;
}

function renderEsfp(p) {
  return `
    ${svgShoulders(p.primary, 40, 116)}
    <path d="M62 122 Q80 144 98 122 Z" fill="#fff7ed"/>
    ${svgPointedEars({
      leftFill: p.primary,
      innerFill: p.earInner,
      outerTip: [38, 32],
      outerMid: [70, 54],
      innerTip: [44, 41],
      innerMid: [65, 55],
    })}
    <ellipse cx="80" cy="84" rx="39" ry="33" fill="${p.primary}"/>
    ${svgForeheadTabbyM(p.secondary, 54, 64, 56, 3)}
    <line x1="46" y1="84" x2="55" y2="85" stroke="${p.secondary}" stroke-width="2.6" stroke-linecap="round"/>
    <line x1="114" y1="84" x2="105" y2="85" stroke="${p.secondary}" stroke-width="2.6" stroke-linecap="round"/>
    <ellipse cx="54" cy="93" rx="6" ry="3.5" fill="#fb7185" opacity="0.45"/>
    <ellipse cx="106" cy="93" rx="6" ry="3.5" fill="#fb7185" opacity="0.45"/>
    <path d="M56 81 Q64 73 72 81" fill="none" stroke="${p.eye}" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M88 81 Q96 73 104 81" fill="none" stroke="${p.eye}" stroke-width="3.2" stroke-linecap="round"/>
    ${svgCatNoseAndMouth({ noseY: 90, noseHalfW: 4.5, noseFill: "#f47280", mouthPath: "M71 98 Q80 107 89 98", strokeColor: "#5c2d0c", strokeWidth: 2 })}
    ${svgCatWhiskers("#9a4a12", 95)}
    ${svgCollar({
      color: p.accent,
      charm: `<circle cx="80" cy="130" r="4.8" fill="#fef08a" stroke="${p.accent}" stroke-width="1.5"/>`,
    })}`;
}

const ARCHETYPE_RENDERERS = {
  INTJ: renderIntj,
  INTP: renderIntp,
  ENTJ: renderEntj,
  ENTP: renderEntp,
  INFJ: renderInfj,
  INFP: renderInfp,
  ENFJ: renderEnfj,
  ENFP: renderEnfp,
  ISTJ: renderIstj,
  ISFJ: renderIsfj,
  ESTJ: renderEstj,
  ESFJ: renderEsfj,
  ISTP: renderIstp,
  ISFP: renderIsfp,
  ESTP: renderEstp,
  ESFP: renderEsfp,
};

/**
 * Render one of the 16 bespoke Animal MBTI editorial SVG avatars.
 * @param {string} mbtiCode - 4-letter MBTI code (e.g. "INTJ", "ENFP")
 * @param {number} [size=160] - output pixel width & height
 * @returns {string} self-contained <svg> markup
 */
export function renderAnimalAvatarSvg(mbtiCode, size = 160) {
  const code = String(mbtiCode || "INTJ").toUpperCase().trim();
  const palette = AVATAR_PALETTES[code] || AVATAR_PALETTES.INTJ;
  const renderer = ARCHETYPE_RENDERERS[code] || renderIntj;
  const clipId = nextUid(`mbti-${palette.code.toLowerCase()}`);
  return wrapMedallion(
    renderer(palette),
    palette,
    size,
    `${palette.code} ${palette.label}`,
    clipId
  );
}

/* ==================== Anonymized Shelter Pet Medallion Renderer ==================== */

const COAT_STYLES = {
  black: { primary: "#2e323d", secondary: "#474d5e", earInner: "#717787", eye: "#f59e0b", nose: "#111827" },
  white: { primary: "#f6f3ee", secondary: "#e5dfd5", earInner: "#ebb5b5", eye: "#3b2c23", nose: "#374151" },
  brown: { primary: "#8c5b3c", secondary: "#c49876", earInner: "#a97758", eye: "#291b12", nose: "#23160f" },
  golden: { primary: "#dda14b", secondary: "#f5d393", earInner: "#bf8131", eye: "#362316", nose: "#23160f" },
  yellow: { primary: "#e5b25d", secondary: "#f7dfb0", earInner: "#c9923e", eye: "#362316", nose: "#23160f" },
  cream: { primary: "#efe0c6", secondary: "#faf3e6", earInner: "#deb6a0", eye: "#4a3322", nose: "#543b2c" },
  gray: { primary: "#7c8594", secondary: "#b4bcc9", earInner: "#c7a9b3", eye: "#10b981", nose: "#334155" },
  orange: { primary: "#e3843b", secondary: "#f6c28b", earInner: "#edae9a", eye: "#3b2517", nose: "#9a4a2e" },
  calico: { primary: "#faf5ee", secondary: "#d97736", patchDark: "#38353a", earInner: "#ebb2b2", eye: "#4a3525", nose: "#d67c7c" },
  tabby: { primary: "#999a8e", secondary: "#5e6055", earInner: "#cf9f9c", eye: "#65a30d", nose: "#6b4c46" },
};

const COAT_RULES = [
  [["calico", "tortie", "tricolor"], "calico"],
  [["tabby"], "tabby"],
  [["black"], "black"],
  [["gray", "grey", "silver", "blue"], "gray"],
  [["gold"], "golden"],
  [["orange", "ginger", "red"], "orange"],
  [["yellow"], "yellow"],
  [["cream", "fawn", "beige"], "cream"],
  [["white"], "white"],
  [["brown", "choc"], "brown"],
];

function resolveCoat(colorName) {
  const raw = String(colorName || "").toLowerCase();
  const isBicolor = raw.includes("/") || raw.includes("&") || raw.includes("white");
  const matched = COAT_RULES.find(([tokens]) => tokens.some((tok) => raw.includes(tok)));
  const baseKey = matched ? matched[1] : "brown";
  const coat = { ...COAT_STYLES[baseKey] };
  if (isBicolor && baseKey !== "white" && baseKey !== "calico") {
    coat.bicolorWhite = true;
  }
  return { baseKey, coat };
}

function renderShelterCatInner(baseKey, coat, collarColor) {
  const patchMarkup =
    baseKey === "calico"
      ? `<path d="M44 78 C44 57 60 51 74 52 C74 68 62 79 45 82 Z" fill="${coat.secondary}"/>
         <path d="M116 82 C116 59 102 52 88 53 C90 69 101 82 115 88 Z" fill="${coat.patchDark}"/>`
      : baseKey === "tabby" || baseKey === "orange"
        ? svgForeheadTabbyM(coat.secondary, 54, 63, 56, 2.8)
        : "";
  const blazeMarkup = coat.bicolorWhite
    ? `<path d="M80 74 C73 86 58 88 54 98 C60 110 70 115 80 115 C90 115 100 110 106 98 C102 88 87 86 80 74 Z" fill="#ffffff"/>`
    : "";
  const mouthColor = baseKey === "black" && !coat.bicolorWhite ? "#cbd5e1" : "#334155";

  return `
    ${svgShoulders(coat.primary, 42, 116)}
    ${coat.bicolorWhite ? `<path d="M66 118 L80 150 L94 118 Z" fill="#ffffff"/>` : ""}
    ${svgPointedEars({
      leftFill: coat.primary,
      innerFill: coat.earInner,
      outerBase: [48, 74],
      outerTip: [40, 32],
      outerMid: [71, 54],
      innerBase: [51, 68],
      innerTip: [46, 42],
      innerMid: [66, 55],
    })}
    <ellipse cx="80" cy="84" rx="37" ry="32" fill="${coat.primary}"/>
    ${patchMarkup}
    ${blazeMarkup}
    ${svgRoundEyes({ y: 81, r: 6, fill: coat.eye, pupilR: 3, highlightR: 1.8, hx: 2, hy: -2 })}
    ${svgCatNoseAndMouth({ noseY: 90, noseHalfW: 4, noseH: 4.5, noseFill: coat.nose, mouthPath: "M74 99 Q80 103 86 99", strokeColor: mouthColor })}
    ${svgCatWhiskers(baseKey === "black" ? "#94a3b8" : "#78716c", 94)}
    ${svgCollar({
      color: collarColor,
      xPad: 58,
      charm: `<circle cx="80" cy="130" r="4" fill="#ffffff" stroke="${collarColor}" stroke-width="1.5"/>`,
    })}`;
}

function renderShelterDogInner(baseKey, coat, collarColor, code) {
  const muzzleFill = coat.bicolorWhite ? "#ffffff" : coat.secondary;
  const perkedEars = code.startsWith("E") && code.includes("T");
  const earMarkup = perkedEars
    ? svgPointedEars({
        leftFill: coat.primary,
        innerFill: coat.earInner,
        outerBase: [48, 68],
        outerTip: [41, 28],
        outerMid: [71, 52],
        innerBase: [52, 64],
        innerTip: [47, 38],
        innerMid: [67, 53],
      })
    : `<ellipse cx="42" cy="89" rx="14" ry="25" transform="rotate(12 42 89)" fill="${coat.earInner}"/>
       <ellipse cx="118" cy="89" rx="14" ry="25" transform="rotate(-12 118 89)" fill="${coat.earInner}"/>`;
  const mouthColor = baseKey === "black" && !coat.bicolorWhite ? "#cbd5e1" : "#3b2719";

  return `
    ${svgShoulders(coat.primary, 38, 116)}
    <path d="M62 118 Q80 144 98 118 Z" fill="${muzzleFill}"/>
    ${earMarkup}
    <ellipse cx="80" cy="83" rx="36" ry="34" fill="${coat.primary}"/>
    <ellipse cx="80" cy="96" rx="21" ry="16" fill="${muzzleFill}"/>
    ${svgRoundEyes({ y: 79, r: 5.2, fill: coat.eye, highlightR: 1.8 })}
    <ellipse cx="80" cy="91" rx="8" ry="5.5" fill="${coat.nose}"/>
    <path d="M72 99 Q80 106 88 99" fill="none" stroke="${mouthColor}" stroke-width="2" stroke-linecap="round"/>
    ${svgCollar({
      color: collarColor,
      curveY: 130,
      charm: `<circle cx="80" cy="130" r="4.2" fill="#fde68a" stroke="${collarColor}" stroke-width="1.4"/>`,
    })}`;
}

/**
 * Render a clean editorial SVG portrait for anonymized shelter pet cards.
 * @param {string|number} species - "cat"/"dog" (or PetFinder numeric 2=Cat, 1=Dog)
 * @param {string} [colorName="Brown"] - coat color label (e.g. "Black", "Golden", "Brown / White")
 * @param {string} [mbtiCode="ENFJ"] - MBTI code for harmonious background & collar tint
 * @param {number} [size=96] - output pixel width & height
 * @returns {string} self-contained <svg> markup
 */
export function renderPetSpeciesSvg(species, colorName = "Brown", mbtiCode = "ENFJ", size = 96) {
  const code = String(mbtiCode || "ENFJ").toUpperCase().trim();
  const palette = AVATAR_PALETTES[code] || AVATAR_PALETTES.ENFJ;
  const spRaw = String(species ?? "").toLowerCase().trim();
  const isCat = spRaw === "cat" || spRaw === "2" || spRaw.includes("cat") || spRaw.includes("feline");
  const { baseKey, coat } = resolveCoat(colorName);
  const clipId = nextUid(`pet-${isCat ? "cat" : "dog"}-${code.toLowerCase()}`);

  const inner = isCat
    ? renderShelterCatInner(baseKey, coat, palette.accent)
    : renderShelterDogInner(baseKey, coat, palette.accent, code);

  return wrapMedallion(
    inner,
    palette,
    size,
    `${colorName || ""} ${isCat ? "Cat" : "Dog"} (${palette.code})`.trim(),
    clipId
  );
}
