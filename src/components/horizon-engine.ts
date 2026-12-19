/**
 * Native WebGL2 realistic Schwarzschild black-hole horizon engine.
 *
 * Preserves the public API createHorizonEngine(canvas) and draw(progress, timeSeconds, dark)
 * while running purely the realistic relativistic accretion-disk shader across every frame:
 * - Progress = 0.0: hero framing aligned to public/horizon/dark.webp with live Keplerian swirl.
 * - Progress 0 -> 1: real 3D perspective camera plunges monotonically from r0 ~ 13.6 down to
 *   the photon sphere (r0 ~ 1.535), growing the shadow dramatically while one curved limb and
 *   turbulent disk sweep past the camera, then pitching tangentially into a flat centered
 *   horizontal horizon line at exact y = 50% inside #030405 starry space.
 */

import {
  HORIZON_DISK_LUT_FRAGMENT_SHADER,
  HORIZON_VERTEX_SHADER,
} from "@/components/horizon-shader-common";
import { HORIZON_FRAGMENT_SHADER } from "@/components/horizon-shaders";

export interface HorizonEngine {
  draw(progress: number, timeSeconds: number, dark: boolean): void;
  dispose(): void;
}

interface UniformLocations {
  resolution: WebGLUniformLocation | null;
  cssSize: WebGLUniformLocation | null;
  time: WebGLUniformLocation | null;
  progress: WebGLUniformLocation | null;
  cameraPos: WebGLUniformLocation | null;
  camFwd: WebGLUniformLocation | null;
  camRight: WebGLUniformLocation | null;
  camUp: WebGLUniformLocation | null;
  focalPx: WebGLUniformLocation | null;
  shadowAngle: WebGLUniformLocation | null;
  horizonMix: WebGLUniformLocation | null;
  isMobile: WebGLUniformLocation | null;
  quality: WebGLUniformLocation | null;
  noiseTex: WebGLUniformLocation | null;
  flowTex: WebGLUniformLocation | null;
  diskTex: WebGLUniformLocation | null;
}

const NOISE_TEX_SIZE = 256;
const DISK_LUT_SIZE = 512;

function hash2i(ix: number, iy: number, seed: number): number {
  let h = Math.imul(ix & 255, 374761393) ^ Math.imul(iy & 255, 668265263) ^ Math.imul(seed, 1442695041);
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

  const val = a + k1 * ux + k2 * uy + k3 * ux * uy;
  const gx = dux * (k1 + k3 * uy);
  const gy = duy * (k2 + k3 * ux);
  return [val, gx, gy];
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
      // Seamless 3-octave periodic FBM (periods 8, 16, 32 match p * 0.125 scale)
      const [n0, gx0, gy0] = periodicSmoothNoiseD(u * 8, v * 8, 8, 7);
      const [n1, gx1, gy1] = periodicSmoothNoiseD(u * 16 + 3.1, v * 16 + 7.4, 16, 23);
      const [n2, gx2, gy2] = periodicSmoothNoiseD(u * 32 + 11.7, v * 32 + 2.9, 32, 47);

      const val = n0 * 0.54 + n1 * 0.27 + n2 * 0.135;
      // Derivative with respect to world coordinate p = u * 8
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

interface CameraState {
  roX: number;
  roY: number;
  roZ: number;
  fwdX: number;
  fwdY: number;
  fwdZ: number;
  rightX: number;
  rightY: number;
  rightZ: number;
  upX: number;
  upY: number;
  upZ: number;
  focalPx: number;
  shadowAngleRad: number;
  horizonMix: number;
}

const DEG_TO_RAD = Math.PI / 180;
const B_CRIT = 1.5 * Math.sqrt(3);

function clamp01(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(edge1 - edge0, 1e-6));
  return t * t * (3 - 2 * t);
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function computeCameraState(
  cssWidth: number,
  cssHeight: number,
  bufWidth: number,
  bufHeight: number,
  progress: number,
): CameraState {
  const p = clamp01(progress);
  const w = Math.max(cssWidth, 1);
  const h = Math.max(cssHeight, 1);
  const isMobile = w < 800;

  const dprScale = Math.max((bufWidth / w + bufHeight / h) * 0.5, 0.25);

  // Hero geometry calibrated to public/horizon/dark.webp (full tilted disk on right on desktop)
  const heroR0 = isMobile ? 14.0 : 13.6;
  const heroCx = isMobile ? 0.5 : 0.732;
  const heroCy = isMobile ? 0.66 : 0.61;
  const heroShadowCss = isMobile
    ? Math.min(0.28 * w, 0.185 * h)
    : Math.min(0.122 * w, 0.23 * h);
  const heroTiltDeg = isMobile ? 14.0 : 15.5;
  const heroIncDeg = isMobile ? 6.0 : 5.2;

  // Derive hero pinhole focal length & exact camera pitch/yaw from desired hero framing
  const heroLapse = Math.sqrt(Math.max(1 - 1 / heroR0, 1e-4));
  const heroThetaS = Math.asin(Math.min(0.999, (B_CRIT * heroLapse) / heroR0));
  const heroFocalCss = heroShadowCss / Math.max(Math.tan(heroThetaS), 1e-4);
  const heroHalfFovY = Math.atan((0.5 * h) / heroFocalCss);

  // Camera yaw/pitch offsets that place the black hole naturally on the hero composition
  const heroPitchOffset = Math.atan(((heroCy - 0.5) * h) / heroFocalCss);
  const heroYawOffset = Math.atan(((0.5 - heroCx) * w) / heroFocalCss);

  // Monotone gravitational plunge from heroR0 down to photon sphere.
  // Mobile uses a gentler mid-dive curve so the swirling curved arch stays rich
  // deeper into the scroll, then settles sub-pixel flat (r0 = 1.512, <0.7px sag)
  // precisely before the final horizon crossfade begins (zero doubling).
  const plunge = isMobile
    ? Math.pow(smoothstep(0.0, 0.92, p), 1.38)
    : Math.pow(smoothstep(0.0, 0.88, p), 1.06);
  const endR0 = isMobile ? 1.512 : 1.535;
  const r0 = Math.exp(lerp(Math.log(heroR0), Math.log(endR0), plunge));
  const lapse = Math.sqrt(Math.max(1 - 1 / r0, 1e-4));
  const shadowAngleRad = Math.asin(Math.min(0.9998, (B_CRIT * lapse) / r0));

  // Lens widens modestly during dive so shadow grows massively (never shrinks!)
  const endHalfFovY = (isMobile ? 35.0 : 27.5) * DEG_TO_RAD;
  const halfFovY = lerp(
    heroHalfFovY,
    endHalfFovY,
    easeInOutCubic(smoothstep(0.0, isMobile ? 0.86 : 0.82, p)),
  );
  const focalCss = (0.5 * h) / Math.max(Math.tan(halfFovY), 1e-4);
  const focalPx = focalCss * dprScale;

  // Pitch lifts camera gaze smoothly onto the curved shadow limb so one limb sweeps
  // edge-to-edge across the viewport and flattens to an exact horizontal band at y = 50%
  let pitch: number;
  if (isMobile) {
    const heroDeltaTheta = heroPitchOffset - heroThetaS;
    const limbClear = heroDeltaTheta * (1 - easeInOutCubic(smoothstep(0.0, 0.86, p)));
    pitch = Math.max(0, shadowAngleRad + limbClear);
  } else {
    pitch = lerp(heroPitchOffset, shadowAngleRad, easeInOutCubic(smoothstep(0.06, 0.80, p)));
  }

  // Asymmetric sweep: drift past the approaching Doppler-bright left shoulder mid-dive
  const yawFade = 1 - easeInOutCubic(smoothstep(0.0, 0.52, p));
  const yawSweep = isMobile
    ? -0.08 * Math.sin(smoothstep(0.16, 0.84, p) * Math.PI)
    : -0.16 * Math.sin(smoothstep(0.14, 0.78, p) * Math.PI);
  const yaw = heroYawOffset * yawFade + yawSweep;

  // Graceful banking roll as we skim the curved limb, leveling exact 0 deg horizontal
  const rollPeak = (isMobile ? -4.2 : -10.5) * DEG_TO_RAD;
  const roll = isMobile
    ? heroTiltDeg * DEG_TO_RAD * (1 - easeInOutCubic(smoothstep(0.14, 0.85, p))) +
      rollPeak * Math.sin(smoothstep(0.18, 0.85, p) * Math.PI)
    : heroTiltDeg * DEG_TO_RAD * (1 - easeInOutCubic(smoothstep(0.12, 0.78, p))) +
      rollPeak * Math.sin(smoothstep(0.18, 0.80, p) * Math.PI);

  // Camera elevation dips down close to the equatorial accretion disk plane
  const incRad = lerp(
    heroIncDeg * DEG_TO_RAD,
    0.95 * DEG_TO_RAD,
    easeInOutCubic(smoothstep(isMobile ? 0.10 : 0.08, isMobile ? 0.90 : 0.86, p)),
  );

  // Position on the +Z meridian at elevation incRad
  const sinInc = Math.sin(incRad);
  const cosInc = Math.cos(incRad);
  const roX = 0;
  const roY = r0 * sinInc;
  const roZ = r0 * cosInc;

  // Orthonormal radial inward basis: toCenter = (0, -sinInc, -cosInc)
  const tcX = 0;
  const tcY = -sinInc;
  const tcZ = -cosInc;

  // horizRight = normalize(cross(toCenter, diskN=(0,1,0))) = (cosInc, 0, 0) normalized -> (1, 0, 0)
  // localUp = normalize(cross(horizRight, toCenter)) = (0, cosInc, -sinInc)
  const luX = 0;
  const luY = cosInc;
  const luZ = -sinInc;

  // Pitch rotates toCenter toward localUp
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  let fX = cp * tcX + sp * luX;
  let fY = cp * tcY + sp * luY;
  let fZ = cp * tcZ + sp * luZ;

  const u0X = -sp * tcX + cp * luX;
  const u0Y = -sp * tcY + cp * luY;
  const u0Z = -sp * tcZ + cp * luZ;

  // Yaw around u0: rightY = normalize(cross(fwd, u0))
  let ryX = fY * u0Z - fZ * u0Y;
  let ryY = fZ * u0X - fX * u0Z;
  let ryZ = fX * u0Y - fY * u0X;
  const ryLen = Math.hypot(ryX, ryY, ryZ) || 1;
  ryX /= ryLen;
  ryY /= ryLen;
  ryZ /= ryLen;

  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  fX = cy * fX + sy * ryX;
  fY = cy * fY + sy * ryY;
  fZ = cy * fZ + sy * ryZ;
  const fLen = Math.hypot(fX, fY, fZ) || 1;
  fX /= fLen;
  fY /= fLen;
  fZ /= fLen;

  // Re-orthogonalize right0 = normalize(cross(fwd, u0))
  let r0X = fY * u0Z - fZ * u0Y;
  let r0Y = fZ * u0X - fX * u0Z;
  let r0Z = fX * u0Y - fY * u0X;
  const r0Len = Math.hypot(r0X, r0Y, r0Z) || 1;
  r0X /= r0Len;
  r0Y /= r0Len;
  r0Z /= r0Len;

  // Roll around fwd: matches positive hero tilt rising toward right
  const cr = Math.cos(roll);
  const sr = Math.sin(roll);
  const rightX = cr * r0X - sr * u0X;
  const rightY = cr * r0Y - sr * u0Y;
  const rightZ = cr * r0Z - sr * u0Z;

  const upX = sr * r0X + cr * u0X;
  const upY = sr * r0Y + cr * u0Y;
  const upZ = sr * r0Z + cr * u0Z;

  // Final settle into deep carbon-black #030405 starry space & exact y=50% horizon line.
  // On mobile, wait until the actual curved limb is already within ~3px of flat (p >= 0.84)
  // so there is zero doubling between curved limb and flat horizon line.
  const horizonMix = isMobile
    ? smoothstep(0.84, 0.96, p)
    : smoothstep(0.64, 0.95, p);

  return {
    roX,
    roY,
    roZ,
    fwdX: fX,
    fwdY: fY,
    fwdZ: fZ,
    rightX,
    rightY,
    rightZ,
    upX,
    upY,
    upZ,
    focalPx: Math.max(focalPx, 8),
    shadowAngleRad,
    horizonMix,
  };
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
    const info = gl.getShaderInfoLog(shader);
    console.error("[horizon-engine] Shader compile failed:", info);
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
    const info = gl.getProgramInfoLog(program);
    console.error("[horizon-engine] Program link failed:", info);
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

function bakeDiskTexture(gl: WebGL2RenderingContext, noise: WebGLTexture) {
  const program = createProgram(gl, HORIZON_VERTEX_SHADER, HORIZON_DISK_LUT_FRAGMENT_SHADER);
  if (!program) return null;
  const target = gl.createFramebuffer();
  const texture = gl.createTexture();
  let ready = false;
  try {
    if (!target || !texture) return null;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, DISK_LUT_SIZE, DISK_LUT_SIZE, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return null;
    gl.viewport(0, 0, DISK_LUT_SIZE, DISK_LUT_SIZE);
    gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, noise);
    gl.uniform1i(gl.getUniformLocation(program, "uNoiseTex"), 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    ready = true;
    return texture;
  } finally {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(target);
    gl.deleteProgram(program);
    if (!ready) gl.deleteTexture(texture);
  }
}

export function createHorizonEngine(
  canvas: HTMLCanvasElement,
): HorizonEngine | null {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "high-performance",
    preserveDrawingBuffer: false,
  });
  if (!gl) return null;

  const program = createProgram(
    gl,
    HORIZON_VERTEX_SHADER,
    HORIZON_FRAGMENT_SHADER,
  );
  if (!program) return null;

  const vao = gl.createVertexArray();
  const noiseTex = createNoiseTexture(gl);
  const flowTex = createFlowTexture(gl);
  const diskTex = noiseTex && bakeDiskTexture(gl, noiseTex);
  if (!vao || !noiseTex || !flowTex || !diskTex) {
    if (diskTex) gl.deleteTexture(diskTex);
    if (vao) gl.deleteVertexArray(vao);
    if (noiseTex) gl.deleteTexture(noiseTex);
    if (flowTex) gl.deleteTexture(flowTex);
    gl.deleteProgram(program);
    return null;
  }

  const uniforms: UniformLocations = {
    resolution: gl.getUniformLocation(program, "uResolution"),
    cssSize: gl.getUniformLocation(program, "uCssSize"),
    time: gl.getUniformLocation(program, "uTime"),
    progress: gl.getUniformLocation(program, "uProgress"),
    cameraPos: gl.getUniformLocation(program, "uCameraPos"),
    camFwd: gl.getUniformLocation(program, "uCamFwd"),
    camRight: gl.getUniformLocation(program, "uCamRight"),
    camUp: gl.getUniformLocation(program, "uCamUp"),
    focalPx: gl.getUniformLocation(program, "uFocalPx"),
    shadowAngle: gl.getUniformLocation(program, "uShadowAngle"),
    horizonMix: gl.getUniformLocation(program, "uHorizonMix"),
    isMobile: gl.getUniformLocation(program, "uIsMobile"),
    quality: gl.getUniformLocation(program, "uQuality"),
    noiseTex: gl.getUniformLocation(program, "uNoiseTex"),
    flowTex: gl.getUniformLocation(program, "uFlowTex"),
    diskTex: gl.getUniformLocation(program, "uDiskTex"),
  };

  // Cache CSS dimensions via ResizeObserver to avoid per-frame layout reads
  let cachedCssWidth = Math.max(canvas.clientWidth || 0, 0);
  let cachedCssHeight = Math.max(canvas.clientHeight || 0, 0);
  let lastBufWidth = 0;
  let lastBufHeight = 0;
  let disposed = false;
  let contextLost = false;

  const bindPipelineState = () => {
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
    gl.uniform1i(uniforms.diskTex, 2);
  };

  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver !== "undefined") {
    resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const box = entry.contentRect;
      if (box.width > 0 && box.height > 0) {
        cachedCssWidth = box.width;
        cachedCssHeight = box.height;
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
    lastBufWidth = 0;
    lastBufHeight = 0;
    bindPipelineState();
  };
  canvas.addEventListener("webglcontextlost", onContextLost);
  canvas.addEventListener("webglcontextrestored", onContextRestored);

  bindPipelineState();

  function draw(progress: number, timeSeconds: number, _dark: boolean): void {
    void _dark;
    if (disposed || contextLost || !gl || gl.isContextLost()) return;

    const bufWidth = gl.drawingBufferWidth;
    const bufHeight = gl.drawingBufferHeight;
    if (bufWidth <= 0 || bufHeight <= 0) return;

    if (bufWidth !== lastBufWidth || bufHeight !== lastBufHeight) {
      gl.viewport(0, 0, bufWidth, bufHeight);
      lastBufWidth = bufWidth;
      lastBufHeight = bufHeight;
    }

    const cssWidth =
      cachedCssWidth > 0 ? cachedCssWidth : bufWidth / (window.devicePixelRatio || 1);
    const cssHeight =
      cachedCssHeight > 0 ? cachedCssHeight : bufHeight / (window.devicePixelRatio || 1);

    const p = clamp01(progress);
    const t = Number.isFinite(timeSeconds) ? timeSeconds : 0;
    const isMobile = cssWidth < 800;
    const cam = computeCameraState(cssWidth, cssHeight, bufWidth, bufHeight, p);
    const quality = isMobile || bufWidth * bufHeight > 3_000_000 ? 0.78 : 1.0;

    if (uniforms.resolution) gl.uniform2f(uniforms.resolution, bufWidth, bufHeight);
    if (uniforms.cssSize) gl.uniform2f(uniforms.cssSize, cssWidth, cssHeight);
    if (uniforms.time) gl.uniform1f(uniforms.time, t);
    if (uniforms.progress) gl.uniform1f(uniforms.progress, p);
    if (uniforms.cameraPos) gl.uniform3f(uniforms.cameraPos, cam.roX, cam.roY, cam.roZ);
    if (uniforms.camFwd) gl.uniform3f(uniforms.camFwd, cam.fwdX, cam.fwdY, cam.fwdZ);
    if (uniforms.camRight) gl.uniform3f(uniforms.camRight, cam.rightX, cam.rightY, cam.rightZ);
    if (uniforms.camUp) gl.uniform3f(uniforms.camUp, cam.upX, cam.upY, cam.upZ);
    if (uniforms.focalPx) gl.uniform1f(uniforms.focalPx, cam.focalPx);
    if (uniforms.shadowAngle) gl.uniform1f(uniforms.shadowAngle, cam.shadowAngleRad);
    if (uniforms.horizonMix) gl.uniform1f(uniforms.horizonMix, cam.horizonMix);
    if (uniforms.isMobile) gl.uniform1f(uniforms.isMobile, isMobile ? 1.0 : 0.0);
    if (uniforms.quality) gl.uniform1f(uniforms.quality, quality);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function dispose(): void {
    if (disposed) return;
    disposed = true;

    resizeObserver?.disconnect();
    resizeObserver = null;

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
  }

  return { draw, dispose };
}
