/**
 * Thin compatibility re-export so existing descent component imports share
 * the single source of truth defined in `src/lib/descent.ts`.
 */
export {
  type DescentColorTreatment,
  type DescentSequenceConfig,
  type DescentVariant,
  DESCENT_ASPECT_RATIO,
  DESCENT_FRAME_COUNT,
  DESCENT_HEIGHT,
  DESCENT_HERO_FRAMING,
  DESCENT_INK_COLOR,
  DESCENT_INK_PAPER,
  DESCENT_MILESTONES,
  DESCENT_REAL_BACKDROP,
  DESCENT_WIDTH,
  INK_DESCENT_SEQUENCE,
  REAL_DESCENT_SEQUENCE,
  clampDescentFrame,
  formatFrameUrl,
  getDescentFramePath,
  getDescentFramePaths,
  getDescentSequence,
  resolveDescentVariant,
} from "@/lib/descent";
