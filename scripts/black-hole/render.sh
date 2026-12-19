#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
SCRIPT_DIR="${ROOT_DIR}/scripts/black-hole"

WIDTH="${WIDTH:-1600}"
HEIGHT="${HEIGHT:-900}"
FRAMES="${FRAMES:-60}"
INK_QUALITY="${INK_QUALITY:-82}"
REAL_QUALITY="${REAL_QUALITY:-78}"
DST_DIR="${DST_DIR:-${ROOT_DIR}/public/descent}"

if [[ -n "${START_FRAME:-}" || -n "${END_FRAME:-}" ]]; then
  dst_abs="$(python3 -c 'import os, sys; print(os.path.realpath(sys.argv[1]))' "${DST_DIR}")"
  pub_abs="$(python3 -c 'import os, sys; print(os.path.realpath(sys.argv[1]))' "${ROOT_DIR}/public/descent")"
  if [[ "${dst_abs}" == "${pub_abs}" ]]; then
    echo "Refusing to encode a partial frame range into public/descent (encoder clears existing *.webp). Set DST_DIR to a separate directory." >&2
    exit 1
  fi
fi

# Per-run unique working directory avoids stale binaries, PPMs, or contact sheets.
WORK_DIR="$(mktemp -d "${TMPDIR:-/tmp}/bh_render_v4.XXXXXX")"
BUILD_BIN="${WORK_DIR}/bh_render_all"
RAW_OUT="${RAW_OUT:-${WORK_DIR}/render}"
SHEETS_OUT="${SHEETS_OUT:-${WORK_DIR}/sheets}"

mkdir -p "${RAW_OUT}" "${SHEETS_OUT}"

# Keep --frames before --start/--end because render_all.cpp resets end_frame on --frames.
render_args=(
  --width "${WIDTH}"
  --height "${HEIGHT}"
  --frames "${FRAMES}"
  --out "${RAW_OUT}"
)
if [[ -n "${START_FRAME:-}" ]]; then
  render_args+=(--start "${START_FRAME}")
fi
if [[ -n "${END_FRAME:-}" ]]; then
  render_args+=(--end "${END_FRAME}")
fi
if [[ "${DUMP_SAMPLE:-0}" == "1" ]]; then
  render_args+=(--dump-sample)
fi

echo "Compiling Schwarzschild Painleve-Gullstrand renderer (C++17)..."
g++ -O3 -march=native -fopenmp -std=c++17 \
  "${SCRIPT_DIR}/render_all.cpp" \
  -o "${BUILD_BIN}"

echo "Rendering frames at ${WIDTH}x${HEIGHT} (frames=${FRAMES}, out=${RAW_OUT})..."
"${BUILD_BIN}" "${render_args[@]}"

echo "Encoding WebP sequences to ${DST_DIR} (ink=${INK_QUALITY}, real=${REAL_QUALITY})..."
python3 "${SCRIPT_DIR}/encode_and_verify.py" \
  --src "${RAW_OUT}" \
  --dst "${DST_DIR}" \
  --sheets "${SHEETS_OUT}" \
  --ink-quality "${INK_QUALITY}" \
  --real-quality "${REAL_QUALITY}"

echo "Done."
echo "  work dir: ${WORK_DIR}"
echo "  raw PPMs: ${RAW_OUT}"
echo "  sheets:   ${SHEETS_OUT}"
