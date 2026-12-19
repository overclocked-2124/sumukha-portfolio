/**
 * Lightweight adaptive WebGL2 engine for the reverse cosmic timeline.
 *
 * Two-pass architecture + tiny periodic mipmapped procedural LUT:
 * - Startup builds a 256x256 seamless RGBA8 noise/ridged/crossFbm/fine LUT on CPU
 *   in ~2-3ms (zero image files, zero network fetches).
 * - Pass 1 renders sharp hero spiral, sweeping copper/blue dust nurseries,
 *   starburst filament rivers, cosmic-web tendrils, and primordial hydrogen
 *   ribbons into an adaptive bilinear-upscaled offscreen FBO.
 * - Pass 2 renders ~940 razor-sharp native-DPR spectral stars, 6 distinct
 *   ancient irregular star clusters, nursery O/B stars, and Population III
 *   first lights in a single additive draw call.
 */

import {
  COSMIC_BG_FRAGMENT_SHADER,
  COSMIC_BG_VERTEX_SHADER,
  COSMIC_STARS_FRAGMENT_SHADER,
  COSMIC_STARS_VERTEX_SHADER,
} from "@/components/cosmic-history-shaders";
import {
  type EpochWeights,
  clamp01,
  mulberry32,
} from "@/components/cosmic-history-timeline";

export interface CosmicHistoryEngine {
  draw(
    progress: number,
    scrollShiftPx: number,
    timeSeconds: number,
    weights: EpochWeights,
    reducedMotion: boolean,
    frameDeltaMs?: number,
  ): void;
  dispose(): void;
}

// ---------------------------------------------------------------------------
// Seamless periodic 256x256 RGBA8 procedural noise/ridged LUT
// ---------------------------------------------------------------------------

function hashPeriodic(ix: number, iy: number, period: number, seed: number): number {
  const x = ((ix % period) + period) % period;
  const y = ((iy % period) + period) % period;
  let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function periodicValue(u: number, v: number, period: number, seed: number): number {
  const fx = u * period;
  const fy = v * period;
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const tx = fx - x0;
  const ty = fy - y0;
  const sx = tx * tx * (3 - 2 * tx);
  const sy = ty * ty * (3 - 2 * ty);
  const a = hashPeriodic(x0, y0, period, seed);
  const b = hashPeriodic(x0 + 1, y0, period, seed);
  const c = hashPeriodic(x0, y0 + 1, period, seed);
  const d = hashPeriodic(x0 + 1, y0 + 1, period, seed);
  return (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
}

function periodicFbm(u: number, v: number, basePeriod: number, octaves: number, seed: number): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let p = basePeriod;
  for (let i = 0; i < octaves; i++) {
    sum += amp * periodicValue(u, v, p, seed + i * 31);
    norm += amp;
    p *= 2;
    amp *= 0.5;
  }
  return sum / norm;
}

function periodicRidged(u: number, v: number, basePeriod: number, octaves: number, seed: number): number {
  let sum = 0;
  let amp = 0.55;
  let norm = 0;
  let p = basePeriod;
  for (let i = 0; i < octaves; i++) {
    const n = periodicValue(u, v, p, seed + i * 47);
    const r = 1 - Math.abs(2 * n - 1);
    sum += amp * r * r;
    norm += amp;
    p *= 2;
    amp *= 0.5;
  }
  return sum / norm;
}

function buildNoiseLutTexture(gl: WebGL2RenderingContext): WebGLTexture | null {
  const size = 256;
  const pixels = new Uint8Array(size * size * 4);
  const inv = 1 / size;

  for (let y = 0; y < size; y++) {
    const v = y * inv;
    for (let x = 0; x < size; x++) {
      const u = x * inv;
      const r = periodicFbm(u, v, 4, 4, 11);
      const g = periodicRidged(u, v, 5, 4, 73);
      const b = periodicFbm(u, v, 6, 4, 139);
      const a = periodicFbm(u, v, 10, 3, 223);
      const idx = (y * size + x) * 4;
      pixels[idx] = Math.min(255, Math.max(0, Math.round(r * 255)));
      pixels[idx + 1] = Math.min(255, Math.max(0, Math.round(g * 255)));
      pixels[idx + 2] = Math.min(255, Math.max(0, Math.round(b * 255)));
      pixels[idx + 3] = Math.min(255, Math.max(0, Math.round(a * 255)));
    }
  }

  const tex = gl.createTexture();
  if (!tex) return null;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.bindTexture(gl.TEXTURE_2D, null);
  return tex;
}

// ---------------------------------------------------------------------------
// Starfield + 6 resolved ancient irregular star clusters (Pass 2)
// ---------------------------------------------------------------------------

function buildStarVertexData(): { data: Float32Array; count: number } {
  const rng = mulberry32(0x4c051c9);
  const rows: number[] = [];

  const emit = (
    x: number,
    y: number,
    size: number,
    depth: number,
    alpha: number,
    temp: number,
    epochKind: number,
    flare: number,
  ) => {
    rows.push(x, y, size, depth, alpha, temp, rng() * Math.PI * 2, epochKind, flare);
  };

  const marginX = (biasEdge: number) => {
    if (rng() < biasEdge) {
      const left = rng() < 0.5;
      const edge = 0.015 + rng() * 0.28;
      return left ? edge : 1 - edge;
    }
    return rng();
  };

  // Far plane: dense faint persistent pinpoint stars
  for (let i = 0; i < 280; i++) {
    emit(rng(), rng(), 0.72 + rng() * 0.55, 0.07 + rng() * 0.07, 0.26 + rng() * 0.34, rng(), 0, 0);
  }

  // Mid plane: structural depth stars
  for (let i = 0; i < 145; i++) {
    emit(
      marginX(0.38),
      rng(),
      0.92 + rng() * 0.78,
      0.18 + rng() * 0.17,
      0.44 + rng() * 0.38,
      rng(),
      0,
      0,
    );
  }

  // Newborn O/B nursery & starburst filament edge stars (Epochs 1 & 2)
  for (let i = 0; i < 130; i++) {
    emit(
      marginX(0.84),
      rng(),
      0.88 + rng() * 0.96,
      0.24 + rng() * 0.24,
      0.48 + rng() * 0.44,
      rng() < 0.68 ? rng() * 0.32 : 0.65 + rng() * 0.35,
      1,
      i < 8 ? 1 : 0,
    );
  }

  // Ancient irregular star clusters (Epoch 3): 6 distinct asymmetric constellations
  // Node indices 0..5 match nodes[] in COSMIC_BG_FRAGMENT_SHADER identically.
  for (let nodeIdx = 0; nodeIdx < 6; nodeIdx++) {
    const memberCount = nodeIdx < 4 ? 46 : 36;
    const tilt = (nodeIdx * 1.37 - 0.5);
    const cosT = Math.cos(tilt);
    const sinT = Math.sin(tilt);
    // Two asymmetric sub-clumps per irregular cluster so zero look circular!
    const subAx = (rng() - 0.5) * 0.04;
    const subAy = (rng() - 0.5) * 0.025;
    const subBx = (rng() - 0.5) * 0.09 + (nodeIdx % 2 === 0 ? 0.035 : -0.035);
    const subBy = (rng() - 0.5) * 0.04;

    for (let m = 0; m < memberCount; m++) {
      const useSubB = m % 3 === 0;
      const spread = Math.pow(rng(), 1.85);
      const ang = rng() * Math.PI * 2;
      const radX = spread * (useSubB ? 0.055 : 0.088);
      const radY = spread * (useSubB ? 0.028 : 0.038);
      const lx = Math.cos(ang) * radX + (useSubB ? subBx : subAx);
      const ly = Math.sin(ang) * radY + (useSubB ? subBy : subAy);
      const ox = cosT * lx - sinT * ly;
      const oy = sinT * lx + cosT * ly;
      const brightMember = m < 4;
      const isBlue = nodeIdx % 2 === 0 ? rng() < 0.78 : rng() < 0.42;
      emit(
        ox,
        oy,
        brightMember ? 1.85 + rng() * 0.95 : 0.92 + rng() * 0.78,
        nodeIdx, // depth repurposed cleanly as cluster node index for epochKind == 3
        brightMember ? 0.96 : 0.54 + rng() * 0.42,
        isBlue ? rng() * 0.28 : 0.56 + rng() * 0.42,
        3,
        m < 2 ? 1 : 0,
      );
    }
  }

  // Primordial Population III first lights (piercing sparse blue-white at 400 Myr)
  for (let i = 0; i < 108; i++) {
    emit(
      marginX(0.86),
      rng(),
      1.05 + rng() * 1.25,
      0.20 + rng() * 0.28,
      0.56 + rng() * 0.42,
      rng() * 0.24,
      2,
      i < 14 ? 1 : 0,
    );
  }

  // Near plane: crisp reference stars with ultra-delicate 4-point diffraction hairlines
  for (let i = 0; i < 32; i++) {
    emit(
      marginX(0.84),
      rng(),
      1.25 + rng() * 0.95,
      0.44 + rng() * 0.26,
      0.62 + rng() * 0.34,
      rng(),
      0,
      i < 12 ? 1 : 0,
    );
  }

  const floatsPerStar = 9;
  return { data: new Float32Array(rows), count: rows.length / floatsPerStar };
}

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error("[cosmic-history-engine] Shader compile failed:", gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(
  gl: WebGL2RenderingContext,
  vertexSrc: string,
  fragmentSrc: string,
): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertexSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSrc);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }

  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);

  gl.detachShader(program, vs);
  gl.detachShader(program, fs);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error("[cosmic-history-engine] Program link failed:", gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

export function createCosmicHistoryEngine(
  canvas: HTMLCanvasElement,
): CosmicHistoryEngine | null {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "default",
    preserveDrawingBuffer: false,
  });
  if (!gl) return null;

  const bgProgram = createProgram(gl, COSMIC_BG_VERTEX_SHADER, COSMIC_BG_FRAGMENT_SHADER);
  const starProgram = createProgram(gl, COSMIC_STARS_VERTEX_SHADER, COSMIC_STARS_FRAGMENT_SHADER);
  if (!bgProgram || !starProgram) {
    if (bgProgram) gl.deleteProgram(bgProgram);
    if (starProgram) gl.deleteProgram(starProgram);
    return null;
  }

  const bgVao = gl.createVertexArray();
  const starVao = gl.createVertexArray();
  const starVbo = gl.createBuffer();
  const fbo = gl.createFramebuffer();
  const fboTex = gl.createTexture();
  const noiseLut = buildNoiseLutTexture(gl);

  if (!bgVao || !starVao || !starVbo || !fbo || !fboTex || !noiseLut) {
    if (bgVao) gl.deleteVertexArray(bgVao);
    if (starVao) gl.deleteVertexArray(starVao);
    if (starVbo) gl.deleteBuffer(starVbo);
    if (fbo) gl.deleteFramebuffer(fbo);
    if (fboTex) gl.deleteTexture(fboTex);
    if (noiseLut) gl.deleteTexture(noiseLut);
    gl.deleteProgram(bgProgram);
    gl.deleteProgram(starProgram);
    return null;
  }

  // Upload star + irregular cluster attributes once (stride = 9 floats = 36 bytes)
  const stars = buildStarVertexData();
  const strideBytes = 9 * 4;
  gl.bindVertexArray(starVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, starVbo);
  gl.bufferData(gl.ARRAY_BUFFER, stars.data, gl.STATIC_DRAW);

  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, strideBytes, 0);
  for (let loc = 1; loc <= 7; loc++) {
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 1, gl.FLOAT, false, strideBytes, (loc + 1) * 4);
  }
  gl.bindVertexArray(null);
  gl.bindBuffer(gl.ARRAY_BUFFER, null);

  const bgU = {
    resolution: gl.getUniformLocation(bgProgram, "uResolution"),
    cssSize: gl.getUniformLocation(bgProgram, "uCssSize"),
    time: gl.getUniformLocation(bgProgram, "uTime"),
    progress: gl.getUniformLocation(bgProgram, "uProgress"),
    quality: gl.getUniformLocation(bgProgram, "uQuality"),
    scrollShift: gl.getUniformLocation(bgProgram, "uScrollShift"),
    weightsA: gl.getUniformLocation(bgProgram, "uWeightsA"),
    weightsB: gl.getUniformLocation(bgProgram, "uWeightsB"),
    noiseLut: gl.getUniformLocation(bgProgram, "uNoiseLut"),
  };

  const starU = {
    cssSize: gl.getUniformLocation(starProgram, "uCssSize"),
    dpr: gl.getUniformLocation(starProgram, "uDpr"),
    time: gl.getUniformLocation(starProgram, "uTime"),
    progress: gl.getUniformLocation(starProgram, "uProgress"),
    scrollNormY: gl.getUniformLocation(starProgram, "uScrollNormY"),
    reducedMotion: gl.getUniformLocation(starProgram, "uReducedMotion"),
    weightsA: gl.getUniformLocation(starProgram, "uWeightsA"),
    weightsB: gl.getUniformLocation(starProgram, "uWeightsB"),
  };

  // Bind LUT sampler unit once
  gl.useProgram(bgProgram);
  if (bgU.noiseLut) gl.uniform1i(bgU.noiseLut, 0);
  gl.useProgram(null);

  const nav = typeof navigator !== "undefined" ? (navigator as Navigator & { deviceMemory?: number }) : undefined;
  const lowHardware =
    (nav?.hardwareConcurrency !== undefined && nav.hardwareConcurrency <= 4) ||
    (nav?.deviceMemory !== undefined && nav.deviceMemory <= 4);

  // LUT cuts fragment cost substantially, so we can afford sharper default FBO scale
  let adaptiveScale = lowHardware ? 0.56 : 0.72;
  let smoothFrameMs = 16.6;
  let cachedCssW = Math.max(canvas.clientWidth || 0, 0);
  let cachedCssH = Math.max(canvas.clientHeight || 0, 0);
  let fboW = 0;
  let fboH = 0;
  let disposed = false;
  let contextLost = false;

  const ensureFboSize = (targetW: number, targetH: number) => {
    const w = Math.max(64, Math.round(targetW));
    const h = Math.max(64, Math.round(targetH));
    if (w === fboW && h === fboH) return;
    fboW = w;
    fboH = h;

    gl.bindTexture(gl.TEXTURE_2D, fboTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fboTex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, null);
  };

  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver !== "undefined") {
    resizeObserver = new ResizeObserver((entries) => {
      const box = entries[0]?.contentRect;
      if (box && box.width > 0 && box.height > 0) {
        cachedCssW = box.width;
        cachedCssH = box.height;
      }
    });
    resizeObserver.observe(canvas);
  }

  const onContextLost = (event: Event) => {
    event.preventDefault();
    contextLost = true;
  };
  const onContextRestored = () => {
    contextLost = false;
    fboW = 0;
    fboH = 0;
  };
  canvas.addEventListener("webglcontextlost", onContextLost);
  canvas.addEventListener("webglcontextrestored", onContextRestored);

  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);

  function draw(
    progress: number,
    scrollShiftPx: number,
    timeSeconds: number,
    weights: EpochWeights,
    reducedMotion: boolean,
    frameDeltaMs?: number,
  ): void {
    if (disposed || contextLost || gl!.isContextLost()) return;

    const bufW = gl!.drawingBufferWidth;
    const bufH = gl!.drawingBufferHeight;
    if (bufW <= 0 || bufH <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = cachedCssW > 0 ? cachedCssW : bufW / dpr;
    const cssH = cachedCssH > 0 ? cachedCssH : bufH / dpr;

    if (typeof frameDeltaMs === "number" && frameDeltaMs > 0 && frameDeltaMs < 250) {
      smoothFrameMs = smoothFrameMs * 0.9 + frameDeltaMs * 0.1;
      if (smoothFrameMs > 28 && adaptiveScale > 0.45) {
        adaptiveScale = Math.max(0.45, adaptiveScale - 0.03);
      } else if (smoothFrameMs < 13 && adaptiveScale < (lowHardware ? 0.62 : 0.80)) {
        adaptiveScale = Math.min(lowHardware ? 0.62 : 0.80, adaptiveScale + 0.015);
      }
    }

    const isMobile = cssW < 768;
    const baseResScale = isMobile ? Math.min(adaptiveScale, 0.62) : adaptiveScale;
    const maxFboPixels = isMobile ? 480_000 : 1_350_000;
    let targetFboW = cssW * baseResScale;
    let targetFboH = cssH * baseResScale;
    if (targetFboW * targetFboH > maxFboPixels) {
      const cap = Math.sqrt(maxFboPixels / Math.max(1, targetFboW * targetFboH));
      targetFboW *= cap;
      targetFboH *= cap;
    }

    ensureFboSize(targetFboW, targetFboH);

    const p = clamp01(progress);
    const t = Number.isFinite(timeSeconds) ? timeSeconds : 0;
    const scrollNormY = scrollShiftPx / Math.max(cssH, 1);
    const shaderQuality = isMobile ? 0.68 : smoothFrameMs > 24 ? 0.74 : 1.0;

    // Pass 1: Volumetric eras via mipmapped periodic LUT -> FBO
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, fbo);
    gl!.viewport(0, 0, fboW, fboH);
    gl!.disable(gl!.BLEND);
    gl!.useProgram(bgProgram);
    gl!.bindVertexArray(bgVao);
    gl!.activeTexture(gl!.TEXTURE0);
    gl!.bindTexture(gl!.TEXTURE_2D, noiseLut);

    if (bgU.resolution) gl!.uniform2f(bgU.resolution, fboW, fboH);
    if (bgU.cssSize) gl!.uniform2f(bgU.cssSize, cssW, cssH);
    if (bgU.time) gl!.uniform1f(bgU.time, t);
    if (bgU.progress) gl!.uniform1f(bgU.progress, p);
    if (bgU.quality) gl!.uniform1f(bgU.quality, shaderQuality);
    if (bgU.scrollShift) gl!.uniform1f(bgU.scrollShift, scrollNormY);
    if (bgU.weightsA) gl!.uniform3f(bgU.weightsA, weights.spiral, weights.nurseries, weights.filaments);
    if (bgU.weightsB) gl!.uniform2f(bgU.weightsB, weights.clusters, weights.dawn);

    gl!.drawArrays(gl!.TRIANGLES, 0, 3);

    // Smooth bilinear upscale into full-DPR backbuffer
    gl!.bindFramebuffer(gl!.READ_FRAMEBUFFER, fbo);
    gl!.bindFramebuffer(gl!.DRAW_FRAMEBUFFER, null);
    gl!.blitFramebuffer(0, 0, fboW, fboH, 0, 0, bufW, bufH, gl!.COLOR_BUFFER_BIT, gl!.LINEAR);
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, null);

    // Pass 2: Razor-sharp native-DPR spectral stars, irregular clusters & first lights
    gl!.viewport(0, 0, bufW, bufH);
    gl!.enable(gl!.BLEND);
    gl!.blendFunc(gl!.ONE, gl!.ONE);
    gl!.useProgram(starProgram);
    gl!.bindVertexArray(starVao);

    const effDpr = bufW / Math.max(cssW, 1);
    if (starU.cssSize) gl!.uniform2f(starU.cssSize, cssW, cssH);
    if (starU.dpr) gl!.uniform1f(starU.dpr, effDpr);
    if (starU.time) gl!.uniform1f(starU.time, t);
    if (starU.progress) gl!.uniform1f(starU.progress, p);
    if (starU.scrollNormY) gl!.uniform1f(starU.scrollNormY, scrollNormY);
    if (starU.reducedMotion) gl!.uniform1f(starU.reducedMotion, reducedMotion ? 1.0 : 0.0);
    if (starU.weightsA) gl!.uniform3f(starU.weightsA, weights.spiral, weights.nurseries, weights.filaments);
    if (starU.weightsB) gl!.uniform2f(starU.weightsB, weights.clusters, weights.dawn);

    gl!.drawArrays(gl!.POINTS, 0, stars.count);

    gl!.disable(gl!.BLEND);
    gl!.bindVertexArray(null);
  }

  function dispose(): void {
    if (disposed) return;
    disposed = true;

    resizeObserver?.disconnect();
    resizeObserver = null;
    canvas.removeEventListener("webglcontextlost", onContextLost);
    canvas.removeEventListener("webglcontextrestored", onContextRestored);

    if (gl && !gl.isContextLost()) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.bindVertexArray(null);
      gl.useProgram(null);
      gl.deleteVertexArray(bgVao);
      gl.deleteVertexArray(starVao);
      gl.deleteBuffer(starVbo);
      gl.deleteFramebuffer(fbo);
      gl.deleteTexture(fboTex);
      gl.deleteTexture(noiseLut);
      gl.deleteProgram(bgProgram);
      gl.deleteProgram(starProgram);
    }
  }

  return { draw, dispose };
}
