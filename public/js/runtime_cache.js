/**
 * Pet MBTI Runtime Cache & Offline Status Controller (ES Module).
 *
 * Registers ./sw.js, tracks online/offline transitions, and inspects the
 * browser Cache Storage so the UI header and insights panel can render
 * offline-ready status. Strictly zero dangerous DOM sinks.
 */

const CACHE_PREFIX = "pet-mbti-";

/**
 * Detect browser capabilities for WebGPU, WASM, Service Worker, Cache API, and network state.
 *
 * @returns {{ webgpu: boolean, wasm: boolean, serviceWorker: boolean, cacheApi: boolean, secureContext: boolean, online: boolean }}
 */
export function detectRuntimeCapabilities() {
  return {
    webgpu: typeof navigator !== "undefined" && "gpu" in navigator,
    wasm: typeof WebAssembly === "object",
    serviceWorker: typeof navigator !== "undefined" && "serviceWorker" in navigator,
    cacheApi: typeof caches !== "undefined",
    secureContext: typeof window !== "undefined" && Boolean(window.isSecureContext),
    online: typeof navigator === "undefined" ? true : navigator.onLine !== false,
  };
}

function isSwEligibleOrigin() {
  if (typeof window === "undefined" || !window.location) return false;
  const { protocol, hostname } = window.location;
  return (
    protocol === "https:" ||
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "[::1]"
  );
}

async function queryServiceWorkerStatus(registration) {
  if (!registration || typeof MessageChannel === "undefined") return null;
  const target =
    registration.active ||
    (typeof navigator !== "undefined" && navigator.serviceWorker
      ? navigator.serviceWorker.controller
      : null);
  if (!target) return null;

  return new Promise((resolve) => {
    const channel = new MessageChannel();
    const timer = setTimeout(() => resolve(null), 1200);
    channel.port1.onmessage = (event) => {
      clearTimeout(timer);
      resolve(event.data || null);
    };
    try {
      target.postMessage({ type: "PET_MBTI_CACHE_STATUS" }, [channel.port2]);
    } catch (_err) {
      clearTimeout(timer);
      resolve(null);
    }
  });
}

function emptyCacheInfo() {
  return {
    shellEntries: 0,
    modelEntries: 0,
    totalEntries: 0,
    cacheNames: [],
    offlineReady: false,
  };
}

/**
 * Inspect Service Worker and browser Cache Storage entry counts.
 *
 * @param {ServiceWorkerRegistration|null} [registration]
 * @returns {Promise<{ shellEntries: number, modelEntries: number, totalEntries: number, cacheNames: string[], offlineReady: boolean }>}
 */
export async function inspectCacheStatus(registration = null) {
  const swStatus = await queryServiceWorkerStatus(registration);
  if (swStatus && swStatus.ok) {
    const shellEntries = Number(swStatus.shellEntries) || 0;
    const modelEntries = Number(swStatus.modelEntries) || 0;
    return {
      shellEntries,
      modelEntries,
      totalEntries: shellEntries + modelEntries,
      cacheNames: [swStatus.shellCache, swStatus.modelCache].filter(Boolean),
      offlineReady: shellEntries > 0,
    };
  }

  if (typeof caches === "undefined") return emptyCacheInfo();

  try {
    const keys = await caches.keys();
    const appKeys = keys.filter((key) => key.startsWith(CACHE_PREFIX));
    let shellEntries = 0;
    let modelEntries = 0;

    for (const key of appKeys) {
      const cache = await caches.open(key);
      const entries = await cache.keys();
      if (key.includes("model")) {
        modelEntries += entries.length;
      } else {
        shellEntries += entries.length;
      }
    }

    return {
      shellEntries,
      modelEntries,
      totalEntries: shellEntries + modelEntries,
      cacheNames: appKeys,
      offlineReady: shellEntries > 0,
    };
  } catch (_err) {
    return emptyCacheInfo();
  }
}

/**
 * Delete all Pet MBTI-prefixed entries in browser Cache Storage.
 *
 * @returns {Promise<{ clearedCaches: number }>}
 */
export async function clearRuntimeCaches() {
  if (typeof caches === "undefined") {
    return { clearedCaches: 0 };
  }
  const keys = await caches.keys();
  const appKeys = keys.filter((key) => key.startsWith(CACHE_PREFIX));
  await Promise.all(appKeys.map((key) => caches.delete(key)));
  return { clearedCaches: appKeys.length };
}

function buildStatusSnapshot({ online, swRegistered, cacheInfo, capabilities, registering }) {
  let state = "direct";
  let labelEn = "Online";
  let labelKo = "온라인";

  if (!online) {
    state = "offline";
    labelEn = cacheInfo.offlineReady ? "Offline (Cached)" : "Offline";
    labelKo = cacheInfo.offlineReady ? "오프라인 (캐시됨)" : "오프라인";
  } else if (cacheInfo.offlineReady || swRegistered) {
    state = "offline-ready";
    labelEn = "Offline Ready";
    labelKo = "오프라인 준비됨";
  } else if (registering) {
    state = "caching";
    labelEn = "Caching…";
    labelKo = "캐시 준비 중…";
  }

  return {
    state,
    online,
    offlineReady: Boolean(cacheInfo.offlineReady || swRegistered),
    swRegistered,
    cachedEntries: cacheInfo.totalEntries,
    shellEntries: cacheInfo.shellEntries,
    modelEntries: cacheInfo.modelEntries,
    cacheNames: cacheInfo.cacheNames || [],
    labelEn,
    labelKo,
    capabilities,
  };
}

function watchWorkerChanges(reg, onUpdate) {
  const watch = (worker) => {
    if (!worker) return;
    worker.addEventListener("statechange", () => {
      if (worker.state === "activated" || worker.state === "installed") {
        onUpdate();
      }
    });
  };
  watch(reg.installing);
  watch(reg.waiting);
  reg.addEventListener("updatefound", () => watch(reg.installing));
}

/**
 * Create a Service Worker registration, online/offline monitor, and Cache Storage controller.
 *
 * @param {object} [options]
 * @param {(status: object) => void} [options.onStatus]
 * @returns {{ getStatus: () => object, refresh: () => Promise<object>, clearCaches: () => Promise<object>, destroy: () => void }}
 */
export function createRuntimeCacheController({ onStatus } = {}) {
  const capabilities = detectRuntimeCapabilities();
  const canUseSw =
    capabilities.serviceWorker && capabilities.secureContext && isSwEligibleOrigin();

  let registration = null;
  let swRegistered = false;
  let registering = canUseSw;
  let destroyed = false;

  let currentStatus = buildStatusSnapshot({
    online: capabilities.online,
    swRegistered: false,
    cacheInfo: emptyCacheInfo(),
    capabilities,
    registering,
  });

  const emit = (nextStatus) => {
    currentStatus = nextStatus;
    if (destroyed || typeof onStatus !== "function") return;
    try {
      onStatus(currentStatus);
    } catch (_err) {
      // Never allow UI callbacks to break runtime cache lifecycle
    }
  };

  const refresh = async () => {
    const online = typeof navigator === "undefined" ? true : navigator.onLine !== false;
    const cacheInfo = await inspectCacheStatus(registration);
    const snapshot = buildStatusSnapshot({
      online,
      swRegistered,
      cacheInfo,
      capabilities: detectRuntimeCapabilities(),
      registering,
    });
    emit(snapshot);
    return snapshot;
  };

  const handleNetworkChange = () => {
    refresh();
  };

  if (typeof window !== "undefined") {
    window.addEventListener("online", handleNetworkChange);
    window.addEventListener("offline", handleNetworkChange);
  }
  if (capabilities.serviceWorker && navigator.serviceWorker) {
    navigator.serviceWorker.addEventListener("controllerchange", handleNetworkChange);
  }

  emit(currentStatus);

  if (canUseSw) {
    navigator.serviceWorker
      .register("./sw.js", { scope: "./" })
      .then((reg) => {
        if (destroyed) return null;
        registration = reg;
        swRegistered = true;
        registering = false;
        watchWorkerChanges(reg, refresh);
        return refresh();
      })
      .catch(() => {
        registering = false;
        return refresh();
      });
  } else {
    refresh();
  }

  return {
    getStatus: () => currentStatus,
    refresh,
    clearCaches: async () => {
      const result = await clearRuntimeCaches();
      await refresh();
      return result;
    },
    destroy: () => {
      destroyed = true;
      if (typeof window !== "undefined") {
        window.removeEventListener("online", handleNetworkChange);
        window.removeEventListener("offline", handleNetworkChange);
      }
      if (capabilities.serviceWorker && navigator.serviceWorker) {
        navigator.serviceWorker.removeEventListener("controllerchange", handleNetworkChange);
      }
    },
  };
}
