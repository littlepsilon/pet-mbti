/**
 * On-Device Browser ONNX Runtime Engine for Pet MBTI (`pet_matcher_ranker.onnx`).
 *
 * - Primary runtime: Real onnxruntime-web (WASM) via pinned jsDelivr CDN.
 * - Automatic transparent fallback: Parses FP32 TensorProto initializers directly
 *   from the fetched .onnx binary ArrayBuffer and executes the exact same
 *   MatMul -> Add -> ReLU -> MatMul -> Add -> ReLU -> MatMul -> Add -> Sigmoid
 *   graph in pure JS Float32 if offline or WASM is blocked.
 */

const ORT_CDN_BASE = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/";
const ORT_SCRIPT_URL = `${ORT_CDN_BASE}ort.min.js`;

const state = {
  initialized: false,
  mode: "loading", // "onnx-wasm" | "onnx-js-parity"
  manifest: null,
  matcherModelSpec: null,
  matcherSession: null,
  matcherJsNet: null,
};

function sigmoid(x) {
  if (x >= 0) {
    const expNeg = Math.exp(-x);
    return 1.0 / (1.0 + expNeg);
  }
  const expPos = Math.exp(x);
  return expPos / (1.0 + expPos);
}

/* ==================== Minimal ONNX Protobuf Initializer Parser ==================== */

function readVarint(bytes, cursor) {
  let result = 0;
  let shift = 0;
  while (cursor.pos < bytes.length) {
    const byteVal = bytes[cursor.pos++];
    if (shift < 35) {
      result += (byteVal & 0x7f) * Math.pow(2, shift);
    }
    if ((byteVal & 0x80) === 0) break;
    shift += 7;
  }
  return result;
}

function skipWireField(bytes, wireType, cursor) {
  if (wireType === 0) {
    readVarint(bytes, cursor);
  } else if (wireType === 1) {
    cursor.pos += 8;
  } else if (wireType === 2) {
    const byteLen = readVarint(bytes, cursor);
    cursor.pos += byteLen;
  } else if (wireType === 5) {
    cursor.pos += 4;
  } else {
    throw new Error(`Unsupported protobuf wire type: ${wireType}`);
  }
}

function decodeUtf8(bytes, start, end) {
  return new TextDecoder("utf-8").decode(bytes.subarray(start, end));
}

function readPackedOrRepeatedDims(bytes, wireType, cursor, dims) {
  if (wireType === 2) {
    const byteLen = readVarint(bytes, cursor);
    const subEnd = cursor.pos + byteLen;
    while (cursor.pos < subEnd) {
      dims.push(readVarint(bytes, cursor));
    }
  } else if (wireType === 0) {
    dims.push(readVarint(bytes, cursor));
  } else {
    skipWireField(bytes, wireType, cursor);
  }
}

function readPackedOrScalarFloats(bytes, wireType, cursor, floatData) {
  if (wireType === 2) {
    const byteLen = readVarint(bytes, cursor);
    const view = new DataView(bytes.buffer, bytes.byteOffset + cursor.pos, byteLen);
    for (let offset = 0; offset < byteLen; offset += 4) {
      floatData.push(view.getFloat32(offset, true));
    }
    cursor.pos += byteLen;
  } else if (wireType === 5) {
    const view = new DataView(bytes.buffer, bytes.byteOffset + cursor.pos, 4);
    floatData.push(view.getFloat32(0, true));
    cursor.pos += 4;
  } else {
    skipWireField(bytes, wireType, cursor);
  }
}

function parseTensorProto(bytes, start, end) {
  const cursor = { pos: start };
  const dims = [];
  let name = "";
  let rawDataSlice = null;
  const floatData = [];

  while (cursor.pos < end) {
    const tag = readVarint(bytes, cursor);
    const fieldNum = tag >>> 3;
    const wireType = tag & 0x07;

    if (fieldNum === 1) {
      readPackedOrRepeatedDims(bytes, wireType, cursor, dims);
    } else if (fieldNum === 4) {
      readPackedOrScalarFloats(bytes, wireType, cursor, floatData);
    } else if (fieldNum === 8 && wireType === 2) {
      const byteLen = readVarint(bytes, cursor);
      name = decodeUtf8(bytes, cursor.pos, cursor.pos + byteLen);
      cursor.pos += byteLen;
    } else if (fieldNum === 9 && wireType === 2) {
      const byteLen = readVarint(bytes, cursor);
      rawDataSlice = bytes.subarray(cursor.pos, cursor.pos + byteLen);
      cursor.pos += byteLen;
    } else {
      skipWireField(bytes, wireType, cursor);
    }
  }

  let data;
  if (rawDataSlice) {
    const count = rawDataSlice.byteLength / 4;
    const view = new DataView(rawDataSlice.buffer, rawDataSlice.byteOffset, rawDataSlice.byteLength);
    data = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      data[i] = view.getFloat32(i * 4, true);
    }
  } else {
    data = new Float32Array(floatData);
  }
  return { name, dims, data };
}

/**
 * Parse FP32 MLP weight/bias initializers (`W1`, `b1`, `W2`, `b2`, `W3`, `b3`)
 * directly from an ONNX binary ArrayBuffer.
 * @param {ArrayBuffer} arrayBuffer
 */
export function parseOnnxMlpInitializers(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  const cursor = { pos: 0 };
  const tensors = {};

  while (cursor.pos < bytes.length) {
    const tag = readVarint(bytes, cursor);
    const fieldNum = tag >>> 3;
    const wireType = tag & 0x07;

    if (fieldNum === 7 && wireType === 2) {
      const graphLen = readVarint(bytes, cursor);
      const graphEnd = cursor.pos + graphLen;
      while (cursor.pos < graphEnd) {
        const gTag = readVarint(bytes, cursor);
        const gField = gTag >>> 3;
        const gWire = gTag & 0x07;
        if (gField === 5 && gWire === 2) {
          const tLen = readVarint(bytes, cursor);
          const tStart = cursor.pos;
          const tEnd = tStart + tLen;
          const tensor = parseTensorProto(bytes, tStart, tEnd);
          if (tensor.name) tensors[tensor.name] = tensor;
          cursor.pos = tEnd;
        } else {
          skipWireField(bytes, gWire, cursor);
        }
      }
    } else {
      skipWireField(bytes, wireType, cursor);
    }
  }

  for (const key of ["W1", "b1", "W2", "b2", "W3", "b3"]) {
    if (!tensors[key]) {
      throw new Error(`Missing expected ONNX MLP initializer: ${key}`);
    }
  }

  return {
    inDim: tensors.W1.dims[0],
    h1: tensors.W1.dims[1],
    h2: tensors.W2.dims[1],
    outDim: tensors.W3.dims[1],
    W1: tensors.W1.data,
    b1: tensors.b1.data,
    W2: tensors.W2.data,
    b2: tensors.b2.data,
    W3: tensors.W3.data,
    b3: tensors.b3.data,
  };
}

/**
 * Execute a 3-layer ReLU->ReLU->Sigmoid MLP forward pass in pure JS Float32.
 * @param {ReturnType<typeof parseOnnxMlpInitializers>} net
 * @param {Float32Array} inputFlat
 * @param {number} batchSize
 * @returns {Float32Array}
 */
export function runJsMlpForward(net, inputFlat, batchSize) {
  const { inDim, h1, h2, outDim, W1, b1, W2, b2, W3, b3 } = net;
  const output = new Float32Array(batchSize * outDim);
  const hidden1 = new Float32Array(h1);
  const hidden2 = new Float32Array(h2);

  for (let batchIdx = 0; batchIdx < batchSize; batchIdx += 1) {
    const inputOffset = batchIdx * inDim;
    for (let j = 0; j < h1; j += 1) {
      let acc = b1[j];
      for (let i = 0; i < inDim; i += 1) {
        acc += inputFlat[inputOffset + i] * W1[i * h1 + j];
      }
      hidden1[j] = acc > 0 ? acc : 0;
    }
    for (let j = 0; j < h2; j += 1) {
      let acc = b2[j];
      for (let i = 0; i < h1; i += 1) {
        acc += hidden1[i] * W2[i * h2 + j];
      }
      hidden2[j] = acc > 0 ? acc : 0;
    }
    const outputOffset = batchIdx * outDim;
    for (let j = 0; j < outDim; j += 1) {
      let acc = b3[j];
      for (let i = 0; i < h2; i += 1) {
        acc += hidden2[i] * W3[i * outDim + j];
      }
      output[outputOffset + j] = sigmoid(acc);
    }
  }
  return output;
}

/* ==================== Dynamic onnxruntime-web Loader ==================== */

function loadOrtScript(timeoutMs = 2600) {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (window.ort) return Promise.resolve(window.ort);

  return new Promise((resolve) => {
    let settled = false;
    const finish = (val) => {
      if (!settled) {
        settled = true;
        resolve(val);
      }
    };
    const timer = setTimeout(() => finish(null), timeoutMs);
    const script = document.createElement("script");
    script.src = ORT_SCRIPT_URL;
    script.async = true;
    script.crossOrigin = "anonymous";
    script.onload = () => {
      clearTimeout(timer);
      finish(window.ort || null);
    };
    script.onerror = () => {
      clearTimeout(timer);
      finish(null);
    };
    document.head.appendChild(script);
  });
}

async function runSessionWithJsFallback(
  session,
  inputName,
  outputName,
  inputFlat,
  tensorShape,
  jsNet,
  batchSize
) {
  const t0 = performance.now();
  let outputData;
  let usedMode = state.mode;

  if (state.mode === "onnx-wasm" && session && typeof window !== "undefined" && window.ort) {
    try {
      const tensor = new window.ort.Tensor("float32", inputFlat, tensorShape);
      const res = await session.run({ [inputName]: tensor });
      outputData = res[outputName].data;
    } catch (_err) {
      outputData = runJsMlpForward(jsNet, inputFlat, batchSize);
      usedMode = "onnx-js-parity";
    }
  } else {
    outputData = runJsMlpForward(jsNet, inputFlat, batchSize);
    usedMode = "onnx-js-parity";
  }

  return {
    outputData,
    latencyMs: Math.max(0.05, performance.now() - t0),
    mode: usedMode,
  };
}

/* ==================== Public Engine Initialization ==================== */

/**
 * Initialize the browser ONNX model (`pet_matcher_ranker.onnx`),
 * preferring `onnxruntime-web` WASM and transparently falling back to JS Float32 parity weights.
 * @param {object|null} [manifestData=null]
 */
export async function initOnnxEngine(manifestData = null) {
  if (state.initialized) {
    return { mode: state.mode, manifest: state.manifest, ready: true };
  }

  const manifest =
    manifestData || (await fetch("./models/manifest.json").then((r) => r.json()));
  state.manifest = manifest;
  state.matcherModelSpec = manifest.models.find((m) => m.file === "pet_matcher_ranker.onnx");

  const [matcherBuf, ortLib] = await Promise.all([
    fetch("./models/pet_matcher_ranker.onnx").then((r) => r.arrayBuffer()),
    loadOrtScript(),
  ]);

  // Always parse JS parity weights from the real .onnx binary as zero-drift fallback
  state.matcherJsNet = parseOnnxMlpInitializers(matcherBuf);

  if (ortLib && ortLib.InferenceSession) {
    try {
      if (ortLib.env && ortLib.env.wasm) {
        ortLib.env.wasm.wasmPaths = ORT_CDN_BASE;
        ortLib.env.wasm.numThreads = 1;
        ortLib.env.wasm.proxy = false;
      }
      state.matcherSession = await ortLib.InferenceSession.create(
        new Uint8Array(matcherBuf),
        { executionProviders: ["wasm"] }
      );
      state.mode = "onnx-wasm";
    } catch (_err) {
      state.matcherSession = null;
      state.mode = "onnx-js-parity";
    }
  } else {
    state.mode = "onnx-js-parity";
  }

  state.initialized = true;
  return { mode: state.mode, manifest: state.manifest, ready: true };
}

/** @returns {{ initialized: boolean, mode: string, manifest: object|null }} */
export function getEngineStatus() {
  return {
    initialized: state.initialized,
    mode: state.mode,
    manifest: state.manifest,
  };
}

/* ==================== Model #1: pet_matcher_ranker.onnx ==================== */

/**
 * Score a batch of shelter pets against the user's 4D MBTI axes and 3D lifestyle profile.
 * @param {number[]} userMbti4d
 * @param {number[]} userLifestyle3d
 * @param {Array<{ features_21d: number[] }>} petsArray
 */
export async function runPetMatcherBatch(userMbti4d, userLifestyle3d, petsArray) {
  if (!state.initialized) await initOnnxEngine();

  const batchSize = petsArray.length;
  const featureBatch = new Float32Array(batchSize * 28);

  for (let i = 0; i < batchSize; i += 1) {
    const offset = i * 28;
    featureBatch[offset + 0] = userMbti4d[0];
    featureBatch[offset + 1] = userMbti4d[1];
    featureBatch[offset + 2] = userMbti4d[2];
    featureBatch[offset + 3] = userMbti4d[3];
    featureBatch[offset + 4] = userLifestyle3d[0];
    featureBatch[offset + 5] = userLifestyle3d[1];
    featureBatch[offset + 6] = userLifestyle3d[2];

    const petFeatures = petsArray[i].features_21d;
    for (let j = 0; j < 21; j += 1) {
      featureBatch[offset + 7 + j] = petFeatures[j];
    }
  }

  const { outputData, latencyMs, mode } = await runSessionWithJsFallback(
    state.matcherSession,
    "features",
    "scores",
    featureBatch,
    [batchSize, 28],
    state.matcherJsNet,
    batchSize
  );

  const scores = new Array(batchSize);
  for (let i = 0; i < batchSize; i += 1) {
    scores[i] = {
      matchScore: Number(outputData[i * 2]),
      longstayRisk: Number(outputData[i * 2 + 1]),
    };
  }
  return { scores, latencyMs, mode };
}
