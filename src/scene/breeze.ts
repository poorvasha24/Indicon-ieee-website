export interface BreezeSample {
  dx: number;
  dy: number;
  dz: number;
  rotX: number;
  rotY: number;
  rotZ: number;
}

export interface VineBreezeParams {
  time: number;
  u: number;
  phase: number;
  amplitudeScale?: number;
  clinging?: boolean;
}

export interface FoliageFlutterParams {
  time: number;
  phase: number;
  amplitudeScale?: number;
}

// Base abbey draft frequencies (~0.35-0.65 rad/s)
const PRIMARY_OMEGA = 0.46;
const SECONDARY_OMEGA = 0.61;
const MICRO_OMEGA = 1.08;

/**
 * Computes calm, organic breeze displacement & small angular sway along a vine.
 * Keeps u = 0 strictly pinned (displacement and rotation are 0 at u = 0)
 * and gradually increases gentle drift & phase lag toward hanging tips (u = 1).
 */
export function computeVineBreeze({
  time,
  u,
  phase,
  amplitudeScale = 1,
  clinging = false,
}: VineBreezeParams): BreezeSample {
  const clampedU = Math.min(1, Math.max(0, u));
  if (clampedU <= 0) {
    return { dx: 0, dy: 0, dz: 0, rotX: 0, rotY: 0, rotZ: 0 };
  }

  // Smooth whip/lag along vine length with zero motion at anchor (u = 0)
  const tipEnvelope = Math.pow(clampedU, 1.45) * amplitudeScale;
  const lag = clampedU * 1.45;

  const w1 = Math.sin(time * PRIMARY_OMEGA + phase - lag);
  const w2 = Math.sin(time * SECONDARY_OMEGA + phase * 1.37 - lag * 0.8 + 1.1);
  const w3 = Math.cos(time * 0.37 + phase * 0.73 - lag * 1.15);

  const lateralWave = w1 * 0.65 + w2 * 0.35;
  const depthWave = w2 * 0.58 + w3 * 0.42;

  // Clinging pillar vines stay tighter to the stone surface
  const driftScale = clinging ? 0.0055 : 0.018;
  const depthScale = clinging ? 0.0022 : 0.011;
  const angleScale = clinging ? 0.022 : 0.038; // ~1.2 deg to 2.2 deg

  return {
    dx: lateralWave * driftScale * tipEnvelope,
    dy: w3 * (clinging ? 0.0018 : 0.0045) * tipEnvelope,
    dz: depthWave * depthScale * tipEnvelope,
    rotX: depthWave * angleScale * 0.75 * tipEnvelope,
    rotY: w3 * angleScale * 0.55 * tipEnvelope,
    rotZ: lateralWave * angleScale * tipEnvelope,
  };
}

/**
 * Computes delicate local micro-flutter (~1-2.5 deg) for individual leaves,
 * fern fronds, and woodland blossoms pivoting from their attachment stem.
 */
export function computeFoliageFlutter({
  time,
  phase,
  amplitudeScale = 1,
}: FoliageFlutterParams): { rotX: number; rotY: number; rotZ: number } {
  const slowA = Math.sin(time * 0.52 + phase);
  const slowB = Math.cos(time * 0.39 + phase * 1.41 + 0.7);
  const subtleRipple = Math.sin(time * MICRO_OMEGA + phase * 2.13);

  return {
    rotX: (slowA * 0.021 + subtleRipple * 0.0055) * amplitudeScale,
    rotY: (slowB * 0.016 + subtleRipple * 0.004) * amplitudeScale,
    rotZ: (slowA * 0.018 - slowB * 0.012 + subtleRipple * 0.005) * amplitudeScale,
  };
}
