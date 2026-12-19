/**
 * Native WebGL2 3D Schwarzschild engine for the live white-hole finale.
 *
 * - Reuses the vertex shader & GPU periodic disk-LUT baker from
 *   horizon-shader-common.ts (read-only) so the white hole shares the exact
 *   crisp, zero-allocation, texture-accelerated speed and filament fidelity
 *   of the black-hole opening.
 * - Uses adaptive internal render scaling based on rolling frame cost,
 *   viewport size, and coarse hardware hints.
 * - Handles WebGL2 context loss/restore gracefully so the SVG fallback takes over.
 */

import {
  HORIZON_DISK_LUT_FRAGMENT_SHADER,
  HORIZON_VERTEX_SHADER,
} from "@/components/horizon-shader-common";
import { WHITE_HOLE_FRAGMENT_SHADER } from "@/components/white-hole-shaders";
import type { WhiteHoleCameraState } from "@/components/white-hole-timeline";

export interface WhiteHoleDrawParams {
  timeSeconds: number;
  camera: WhiteHoleCameraState;
}

export interface WhiteHoleEngine {
  draw(params: WhiteHoleDrawParams, frameDeltaMs?: number): void;
  resize(cssWidth: number, cssHeight: number): void;
  getQuality(): number;
  isContextLost(): boolean;
  dispose(): void;
}

export interface WhiteHoleEngineOptions {
  onContextLost?: () => void;
  onContextRestored?: () => void;
}

interface UniformLocations {
  resolution: WebGLUniformLocation | null;
  time: WebGLUniformLocation | null;
  pull: WebGLUniformLocation | null;
  cameraPos: WebGLUniformLocation | null;
  camFwd: WebGLUniformLocation | null;
  camRight: WebGLUniformLocation | null;
  camUp: WebGLUniformLocation | null;
  focalPx: WebGLUniformLocation | null;
  shadowAngle: WebGLUniformLocation | null;
  horizonMix: WebGLUniformLocation | null;
  veil: WebGLUniformLocation | null;
  lineGlow: WebGLUniformLocation | null;
  restMix: WebGLUniformLocation | null;
  bend: WebGLUniformLocation | null;
  coreIgnite: WebGLUniformLocation | null;
  diskReveal: WebGLUniformLocation | null;
  isMobile: WebGLUniformLocation | null;
  quality: WebGLUniformLocation | null;
  noiseTex: WebGLUniformLocation | null;
  flowTex: WebGLUniformLocation | null;
  diskTex: WebGLUniformLocation | null;
}

const NOISE_TEX_SIZE = 256;
const DISK_LUT_SIZE = 512;
const MAX_BACKING_PIXELS = 1_450_000;
const SCALE_STEPS = [0.58, 0.70, 0.82, 0.92, 1.0] as const;

function hash2i(ix: number, iy: number, seed: number): number {
  let h =
    Math.imul(ix & 255, 374761393) ^
    Math.imul(iy & 255, 668265263) ^
    Math.imul(seed, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

function periodicSmoothNoiseD(
  x: number,
  y: number,
  period: number,
  seed: number,
): [number, number, number] {
  const px = ((x % period) + period) % period;
  const py = ((y % period) + period) % period;
  const ix = Math.floor(px);
  const iy = Math.floor(py);
  const fx = px - ix;
  const fy = py - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const dux = 6 * fx * (1 - fx);
  const duy = 6 * fy * (1 - fy);

  const ix1 = (ix + 1) % period;
  const iy1 = (iy + 1) % period;

  const a = hash2i(ix, iy, seed);
  const b = hash2i(ix1, iy, seed);
  const c = hash2i(ix, iy1, seed);
  const d = hash2i(ix1, iy1, seed);

  const k1 = b - a;
  const k2 = c - a;
  const k3 = a - b - c + d;

  return [
    a + k1 * ux + k2 * uy + k3 * ux * uy,
    dux * (k1 + k3 * uy),
    duy * (k2 + k3 * ux),
  ];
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
    console.error("[white-hole-engine] Shader compile error:", gl.getShaderInfoLog(shader));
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
    console.error("[white-hole-engine] Program link error:", gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

function createNoiseTexture(gl: WebGL2RenderingContext): WebGLTexture | null {
  const tex = gl.createTexture();
  if (!tex) return null;

  const data = new Uint8Array(NOISE_TEX_SIZE * NOISE_TEX_SIZE * 4);
  for (let y = 0; y < NOISE_TEX_SIZE; y++) {
    for (let x = 0; x < NOISE_TEX_SIZE; x++) {
      const idx = (y * NOISE_TEX_SIZE + x) * 4;
      data[idx] = Math.min(255, Math.floor(hash2i(x, y, 11) * 256));
      data[idx + 1] = Math.min(255, Math.floor(hash2i(x + 37, y + 17, 29) * 256));
      data[idx + 2] = Math.min(255, Math.floor(hash2i(x + 101, y + 73, 53) * 256));
      data[idx + 3] = Math.min(255, Math.floor(hash2i(x + 199, y + 139, 97) * 256));
    }
  }

  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    NOISE_TEX_SIZE,
    NOISE_TEX_SIZE,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    data,
  );
  return tex;
}

function createFlowTexture(gl: WebGL2RenderingContext): WebGLTexture | null {
  const tex = gl.createTexture();
  if (!tex) return null;

  const data = new Uint8Array(NOISE_TEX_SIZE * NOISE_TEX_SIZE * 4);
  for (let y = 0; y < NOISE_TEX_SIZE; y++) {
    const v = y / NOISE_TEX_SIZE;
    for (let x = 0; x < NOISE_TEX_SIZE; x++) {
      const u = x / NOISE_TEX_SIZE;
      const [n0, gx0, gy0] = periodicSmoothNoiseD(u * 8, v * 8, 8, 7);
      const [n1, gx1, gy1] = periodicSmoothNoiseD(u * 16 + 3.1, v * 16 + 7.4, 16, 23);
      const [n2, gx2, gy2] = periodicSmoothNoiseD(u * 32 + 11.7, v * 32 + 2.9, 32, 47);

      const val = n0 * 0.54 + n1 * 0.27 + n2 * 0.135;
      const gx = gx0 * 0.54 + gx1 * 0.54 + gx2 * 0.54;
      const gy = gy0 * 0.54 + gy1 * 0.54 + gy2 * 0.54;

      const idx = (y * NOISE_TEX_SIZE + x) * 4;
      data[idx] = Math.max(0, Math.min(255, Math.round(val * 255)));
      data[idx + 1] = Math.max(0, Math.min(255, Math.round((0.5 + gx * 0.25) * 255)));
      data[idx + 2] = Math.max(0, Math.min(255, Math.round((0.5 + gy * 0.25) * 255)));
      data[idx + 3] = 255;
    }
  }

  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    NOISE_TEX_SIZE,
    NOISE_TEX_SIZE,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    data,
  );
  return tex;
}

function bakeDiskLut(
  gl: WebGL2RenderingContext,
  vao: WebGLVertexArrayObject,
  noiseTex: WebGLTexture,
): WebGLTexture | null {
  const bakeProgram = createProgram(
    gl,
    HORIZON_VERTEX_SHADER,
    HORIZON_DISK_LUT_FRAGMENT_SHADER,
  );
  if (!bakeProgram) return null;

  const diskTex = gl.createTexture();
  const fbo = gl.createFramebuffer();
  if (!diskTex || !fbo) {
    if (diskTex) gl.deleteTexture(diskTex);
    if (fbo) gl.deleteFramebuffer(fbo);
    gl.deleteProgram(bakeProgram);
    return null;
  }

  gl.bindTexture(gl.TEXTURE_2D, diskTex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    DISK_LUT_SIZE,
    DISK_LUT_SIZE,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    null,
  );

  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D,
    diskTex,
    0,
  );

  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(fbo);
    gl.deleteTexture(diskTex);
    gl.deleteProgram(bakeProgram);
    return null;
  }

  gl.viewport(0, 0, DISK_LUT_SIZE, DISK_LUT_SIZE);
  gl.useProgram(bakeProgram);
  gl.bindVertexArray(vao);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, noiseTex);
  const loc = gl.getUniformLocation(bakeProgram, "uNoiseTex");
  if (loc) gl.uniform1i(loc, 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);

  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.bindTexture(gl.TEXTURE_2D, diskTex);
  gl.generateMipmap(gl.TEXTURE_2D);

  gl.deleteFramebuffer(fbo);
  gl.deleteProgram(bakeProgram);
  return diskTex;
}

function getInitialScaleIndex(cssWidth: number): number {
  const cores = typeof navigator !== "undefined" ? navigator.hardwareConcurrency || 8 : 8;
  const mem =
    typeof navigator !== "undefined" && "deviceMemory" in navigator
      ? Number((navigator as Navigator & { deviceMemory?: number }).deviceMemory || 8)
      : 8;

  if (cssWidth < 640) return mem <= 4 || cores <= 4 ? 1 : 2;
  if (cores <= 4 || mem <= 4) return 2;
  if (cssWidth < 1024) return 3;
  return 4;
}

export function createWhiteHoleEngine(
  canvas: HTMLCanvasElement,
  options: WhiteHoleEngineOptions = {},
): WhiteHoleEngine | null {
  let gl: WebGL2RenderingContext | null = null;
  try {
    gl = canvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "default",
      preserveDrawingBuffer: false,
    });
  } catch {
    return null;
  }
  if (!gl) return null;

  const program = createProgram(
    gl,
    HORIZON_VERTEX_SHADER,
    WHITE_HOLE_FRAGMENT_SHADER,
  );
  if (!program) return null;

  const vao = gl.createVertexArray();
  if (!vao) {
    gl.deleteProgram(program);
    return null;
  }

  const noiseTex = createNoiseTexture(gl);
  const flowTex = createFlowTexture(gl);
  if (!noiseTex || !flowTex) {
    if (noiseTex) gl.deleteTexture(noiseTex);
    if (flowTex) gl.deleteTexture(flowTex);
    gl.deleteVertexArray(vao);
    gl.deleteProgram(program);
    return null;
  }

  const diskTex = bakeDiskLut(gl, vao, noiseTex);
  if (!diskTex) {
    gl.deleteTexture(noiseTex);
    gl.deleteTexture(flowTex);
    gl.deleteVertexArray(vao);
    gl.deleteProgram(program);
    return null;
  }

  const uniforms: UniformLocations = {
    resolution: gl.getUniformLocation(program, "uResolution"),
    time: gl.getUniformLocation(program, "uTime"),
    pull: gl.getUniformLocation(program, "uPull"),
    cameraPos: gl.getUniformLocation(program, "uCameraPos"),
    camFwd: gl.getUniformLocation(program, "uCamFwd"),
    camRight: gl.getUniformLocation(program, "uCamRight"),
    camUp: gl.getUniformLocation(program, "uCamUp"),
    focalPx: gl.getUniformLocation(program, "uFocalPx"),
    shadowAngle: gl.getUniformLocation(program, "uShadowAngle"),
    horizonMix: gl.getUniformLocation(program, "uHorizonMix"),
    veil: gl.getUniformLocation(program, "uVeil"),
    lineGlow: gl.getUniformLocation(program, "uLineGlow"),
    restMix: gl.getUniformLocation(program, "uRestMix"),
    bend: gl.getUniformLocation(program, "uBend"),
    coreIgnite: gl.getUniformLocation(program, "uCoreIgnite"),
    diskReveal: gl.getUniformLocation(program, "uDiskReveal"),
    isMobile: gl.getUniformLocation(program, "uIsMobile"),
    quality: gl.getUniformLocation(program, "uQuality"),
    noiseTex: gl.getUniformLocation(program, "uNoiseTex"),
    flowTex: gl.getUniformLocation(program, "uFlowTex"),
    diskTex: gl.getUniformLocation(program, "uDiskTex"),
  };

  let cssWidth = Math.max(1, Math.round(canvas.clientWidth || window.innerWidth || 1));
  let cssHeight = Math.max(1, Math.round(canvas.clientHeight || window.innerHeight || 1));
  let scaleIndex = getInitialScaleIndex(cssWidth);
  let lastBufW = 0;
  let lastBufH = 0;
  let avgDeltaMs = 16.6;
  let slowFrames = 0;
  let fastFrames = 0;
  let disposed = false;
  let contextLost = false;

  const applyBufferSize = () => {
    if (disposed || contextLost || !gl || gl.isContextLost()) return;
    const rawDpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
    const maxDpr = cssWidth < 640 ? 1.5 : 1.75;
    const scale = SCALE_STEPS[scaleIndex];
    const effectiveDpr = Math.min(rawDpr, maxDpr) * scale;

    let bufW = Math.max(1, Math.round(cssWidth * effectiveDpr));
    let bufH = Math.max(1, Math.round(cssHeight * effectiveDpr));

    const pixels = bufW * bufH;
    if (pixels > MAX_BACKING_PIXELS) {
      const shrink = Math.sqrt(MAX_BACKING_PIXELS / pixels);
      bufW = Math.max(1, Math.round(bufW * shrink));
      bufH = Math.max(1, Math.round(bufH * shrink));
    }

    if (bufW === lastBufW && bufH === lastBufH) return;
    lastBufW = bufW;
    lastBufH = bufH;
    canvas.width = bufW;
    canvas.height = bufH;
    gl.viewport(0, 0, bufW, bufH);
  };

  const adaptQuality = (frameDeltaMs: number) => {
    if (!Number.isFinite(frameDeltaMs) || frameDeltaMs <= 0 || frameDeltaMs > 120) {
      return;
    }
    avgDeltaMs = avgDeltaMs * 0.88 + frameDeltaMs * 0.12;
    if (avgDeltaMs > 26 && frameDeltaMs > 22) {
      slowFrames++;
      fastFrames = 0;
      if (slowFrames >= 12 && scaleIndex > 0) {
        scaleIndex--;
        slowFrames = 0;
        applyBufferSize();
      }
    } else if (avgDeltaMs < 15.8) {
      fastFrames++;
      slowFrames = 0;
      if (fastFrames >= 90 && scaleIndex < SCALE_STEPS.length - 1) {
        scaleIndex++;
        fastFrames = 0;
        applyBufferSize();
      }
    } else {
      slowFrames = Math.max(0, slowFrames - 1);
    }
  };

  const onContextLost = (event: Event) => {
    event.preventDefault();
    contextLost = true;
    options.onContextLost?.();
  };

  const onContextRestored = () => {
    contextLost = false;
    lastBufW = 0;
    lastBufH = 0;
    applyBufferSize();
    options.onContextRestored?.();
  };

  canvas.addEventListener("webglcontextlost", onContextLost);
  canvas.addEventListener("webglcontextrestored", onContextRestored);

  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);
  gl.disable(gl.BLEND);
  gl.useProgram(program);
  gl.bindVertexArray(vao);

  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, noiseTex);
  if (uniforms.noiseTex) gl.uniform1i(uniforms.noiseTex, 0);

  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, flowTex);
  if (uniforms.flowTex) gl.uniform1i(uniforms.flowTex, 1);

  gl.activeTexture(gl.TEXTURE2);
  gl.bindTexture(gl.TEXTURE_2D, diskTex);
  if (uniforms.diskTex) gl.uniform1i(uniforms.diskTex, 2);

  applyBufferSize();

  function resize(nextW: number, nextH: number): void {
    const w = Math.max(1, Math.round(nextW));
    const h = Math.max(1, Math.round(nextH));
    if (w === cssWidth && h === cssHeight) return;
    cssWidth = w;
    cssHeight = h;
    applyBufferSize();
  }

  function draw(params: WhiteHoleDrawParams, frameDeltaMs?: number): void {
    if (disposed || contextLost || !gl || gl.isContextLost()) return;
    if (typeof frameDeltaMs === "number") adaptQuality(frameDeltaMs);

    const bufW = gl.drawingBufferWidth;
    const bufH = gl.drawingBufferHeight;
    if (bufW <= 0 || bufH <= 0) return;

    const wrappedTime = Number.isFinite(params.timeSeconds)
      ? ((params.timeSeconds % 3600) + 3600) % 3600
      : 0;
    const quality = SCALE_STEPS[scaleIndex];
    const cam = params.camera;

    gl.useProgram(program);
    gl.bindVertexArray(vao);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, noiseTex);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, flowTex);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, diskTex);

    gl.uniform2f(uniforms.resolution, bufW, bufH);
    gl.uniform1f(uniforms.time, wrappedTime);
    gl.uniform1f(uniforms.pull, cam.pull);
    gl.uniform3f(uniforms.cameraPos, cam.roX, cam.roY, cam.roZ);
    gl.uniform3f(uniforms.camFwd, cam.fwdX, cam.fwdY, cam.fwdZ);
    gl.uniform3f(uniforms.camRight, cam.rightX, cam.rightY, cam.rightZ);
    gl.uniform3f(uniforms.camUp, cam.upX, cam.upY, cam.upZ);
    gl.uniform1f(uniforms.focalPx, cam.focalPx);
    gl.uniform1f(uniforms.shadowAngle, cam.shadowAngleRad);
    gl.uniform1f(uniforms.horizonMix, cam.horizonMix);
    gl.uniform1f(uniforms.veil, cam.veil);
    gl.uniform1f(uniforms.lineGlow, cam.lineGlow);
    gl.uniform1f(uniforms.restMix, cam.restMix);
    gl.uniform1f(uniforms.bend, cam.bend);
    gl.uniform1f(uniforms.coreIgnite, cam.coreIgnite);
    gl.uniform1f(uniforms.diskReveal, cam.diskReveal);
    gl.uniform1f(uniforms.isMobile, cam.isMobile ? 1.0 : 0.0);
    gl.uniform1f(uniforms.quality, quality);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function dispose(): void {
    if (disposed) return;
    disposed = true;
    canvas.removeEventListener("webglcontextlost", onContextLost);
    canvas.removeEventListener("webglcontextrestored", onContextRestored);

    if (gl && !gl.isContextLost()) {
      gl.bindVertexArray(null);
      gl.useProgram(null);
      gl.deleteTexture(noiseTex);
      gl.deleteTexture(flowTex);
      gl.deleteTexture(diskTex);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    }
    gl = null;
  }

  return {
    draw,
    resize,
    getQuality: () => SCALE_STEPS[scaleIndex],
    isContextLost: () => contextLost || !gl || gl.isContextLost(),
    dispose,
  };
}
