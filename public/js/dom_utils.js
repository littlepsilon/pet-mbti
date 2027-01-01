/**
 * Shared Zero-XSS DOM, SVG, Portrait, Toast, and Localization Helpers.
 * Safe to import in both Browser and Node ESM environments.
 */

import { renderAnimalAvatarSvg } from "./avatars.js";

const toastTimers = new WeakMap();

const DIRECT_PROP_HANDLERS = {
  className: (node, val) => {
    node.className = String(val);
  },
  id: (node, val) => {
    node.id = String(val);
  },
  type: (node, val) => {
    node.type = String(val);
  },
  value: (node, val) => {
    node.value = String(val);
  },
  selected: (node, val) => {
    node.selected = Boolean(val);
  },
  disabled: (node, val) => {
    node.disabled = Boolean(val);
  },
  colSpan: (node, val) => {
    node.colSpan = Number(val);
  },
  htmlFor: (node, val) => {
    node.htmlFor = String(val);
  },
  text: (node, val) => {
    node.textContent = String(val);
  },
  style: (node, val) => {
    if (val && typeof val === "object") {
      Object.assign(node.style, val);
    }
  },
  dataset: (node, val) => {
    if (!val || typeof val !== "object") return;
    for (const [k, v] of Object.entries(val)) {
      if (v !== undefined && v !== null) {
        node.dataset[k] = String(v);
      }
    }
  },
  attrs: (node, val) => {
    if (!val || typeof val !== "object") return;
    for (const [k, v] of Object.entries(val)) {
      if (v !== undefined && v !== null) {
        node.setAttribute(k, String(v));
      }
    }
  },
  on: (node, val) => {
    if (!val || typeof val !== "object") return;
    for (const [evt, handler] of Object.entries(val)) {
      if (typeof handler === "function") {
        node.addEventListener(evt, handler);
      }
    }
  },
};

/**
 * Create a DOM element safely without HTML string interpolation.
 *
 * @param {string} tag
 * @param {object} [attrs]
 * @param {Array|Node|string|number|boolean|null} [children]
 * @returns {HTMLElement}
 */
export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  if (attrs && typeof attrs === "object") {
    for (const [key, val] of Object.entries(attrs)) {
      if (val === undefined || val === null) continue;
      const handler = DIRECT_PROP_HANDLERS[key];
      if (handler) {
        handler(node, val);
      } else if (typeof val !== "object" && typeof val !== "function") {
        node.setAttribute(key, String(val));
      }
    }
  }

  const items = Array.isArray(children) ? children : [children];
  for (const child of items) {
    if (child === null || child === undefined || child === false) continue;
    if (typeof child === "string" || typeof child === "number") {
      node.appendChild(document.createTextNode(String(child)));
    } else if (typeof Node !== "undefined" && child instanceof Node) {
      node.appendChild(child);
    }
  }
  return node;
}

/**
 * Parse and mount a sanitized SVG string into a container via DOMParser.
 *
 * @param {Element|null} container
 * @param {string} rawSvgText
 * @returns {Element|null}
 */
export function mountSafeSvg(container, rawSvgText) {
  if (!container) return null;
  const parser = new DOMParser();
  const doc = parser.parseFromString(String(rawSvgText || ""), "image/svg+xml");
  const svgEl = doc.documentElement;
  if (!svgEl || svgEl.tagName.toLowerCase() !== "svg" || doc.querySelector("parsererror")) {
    container.replaceChildren();
    return null;
  }
  const imported = document.importNode(svgEl, true);
  container.replaceChildren(imported);
  return imported;
}

/**
 * Mount a storybook MBTI animal portrait image with automatic SVG fallback.
 *
 * @param {Element|null} container
 * @param {string} mbti
 * @param {object} [options]
 * @param {string} [options.sizeClass]
 * @param {string} [options.alt]
 * @param {boolean} [options.decorative]
 * @param {number} [options.size]
 * @param {boolean} [options.eager]
 * @param {string} [options.imagePath]
 * @returns {HTMLImageElement|null}
 */
export function mountPortrait(
  container,
  mbti,
  {
    sizeClass = "",
    alt = "",
    decorative = false,
    size = 160,
    eager = false,
    imagePath = "",
  } = {}
) {
  if (!container) return null;
  const code = String(mbti || "INTJ").toUpperCase();
  const src = imagePath || `./assets/mbti/${code}.jpg`;
  const className = sizeClass ? `portrait-img ${sizeClass}` : "portrait-img";
  const attrs = {
    src,
    alt: decorative ? "" : alt || `${code} animal portrait`,
    loading: eager ? "eager" : "lazy",
    decoding: "async",
    width: String(size),
    height: String(size),
  };
  if (decorative) {
    attrs["aria-hidden"] = "true";
  }

  const img = el("img", {
    className,
    attrs,
    on: {
      error: () => {
        mountSafeSvg(container, renderAnimalAvatarSvg(code, size));
      },
    },
  });

  container.replaceChildren(img);
  return img;
}

/**
 * Display a transient accessible toast message inside a live region element.
 *
 * @param {Element|string|null} toastEl
 * @param {string} message
 * @param {number} [durationMs]
 */
export function showToast(toastEl, message, durationMs = 2400) {
  const region =
    typeof toastEl === "string" ? document.getElementById(toastEl) : toastEl;
  if (!region || !message) return;

  const existing = toastTimers.get(region);
  if (existing) {
    clearTimeout(existing.fadeTimer);
    clearTimeout(existing.clearTimer);
  }

  const item = el("div", { className: "toast-item", text: message });
  region.replaceChildren(item);

  const fadeTimer = setTimeout(() => {
    item.classList.add("toast-leaving");
    const clearTimer = setTimeout(() => {
      if (region.contains(item)) {
        region.replaceChildren();
      }
      toastTimers.delete(region);
    }, 220);
    toastTimers.set(region, { fadeTimer, clearTimer });
  }, durationMs);

  toastTimers.set(region, { fadeTimer, clearTimer: null });
}

function hasLocalizedValue(val) {
  if (typeof val === "string") return val.length > 0;
  if (Array.isArray(val)) return val.length > 0;
  return false;
}

/**
 * Safely resolve a localized string or array from a trilingual dictionary.
 * Pure JS: safe in both Browser and Node.js.
 *
 * @param {object|string|Array|null|undefined} entry
 * @param {string} lang
 * @param {*} [fallback]
 * @returns {*}
 */
export function pickLocalized(entry, lang, fallback = "") {
  if (entry === null || entry === undefined) return fallback;
  if (typeof entry === "string" || Array.isArray(entry)) return entry;
  if (typeof entry !== "object") return String(entry);
  for (const key of [lang, "en", "ko", "ms"]) {
    if (key && hasLocalizedValue(entry[key])) {
      return entry[key];
    }
  }
  return fallback;
}

/**
 * Format a Date as YYYY-MM-DD in local calendar time.
 *
 * @param {Date|string|number} [date]
 * @returns {string}
 */
export function formatDateIso(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
