import { TABLE_W, TABLE_D } from '../data/workbenchLayout';

/**
 * Mutable module-level pointer & delayed-history store (zero React re-renders).
 * Shared by RoamingBot (live follow & lookTarget) and RoboticArm (-5s delayed follow).
 */
export const pointerStore = {
  current: { x: 0, z: 2.6 },
  hasPointer: false,
  history: [], // Array<{ x: number, z: number, t: number }>
  lastRecordAt: 0,
};

const HISTORY_SAMPLE_MS = 80;
const HISTORY_RETENTION_MS = 6500;

export function updateWorkbenchPointer(x, z) {
  const maxX = TABLE_W / 2 - 0.15;
  const maxZ = TABLE_D / 2 - 0.15;
  pointerStore.current.x = Math.max(-maxX, Math.min(maxX, x));
  pointerStore.current.z = Math.max(-maxZ, Math.min(maxZ, z));
  pointerStore.hasPointer = true;
}

/**
 * Called from LightingRig useFrame (~80ms throttle) so DOM mousemove never allocates or churns.
 */
export function tickPointerHistory(now = performance.now()) {
  if (!pointerStore.hasPointer) return;

  if (now - pointerStore.lastRecordAt >= HISTORY_SAMPLE_MS) {
    pointerStore.lastRecordAt = now;
    pointerStore.history.push({
      x: pointerStore.current.x,
      z: pointerStore.current.z,
      t: now,
    });

    const cutoff = now - HISTORY_RETENTION_MS;
    const hist = pointerStore.history;
    while (hist.length > 0 && hist[0].t < cutoff) {
      hist.shift();
    }
  }
}

/**
 * Returns linearly interpolated cursor position from `delayMs` ago,
 * or `null` during the initial ~5 seconds before delayed history exists.
 */
export function sampleDelayedPointer(delayMs = 5000) {
  const hist = pointerStore.history;
  if (!hist || hist.length === 0) return null;

  const targetT = performance.now() - delayMs;
  if (hist[0].t > targetT) {
    return null;
  }

  const last = hist[hist.length - 1];
  if (last.t <= targetT) {
    return { x: last.x, z: last.z };
  }

  for (let i = hist.length - 2; i >= 0; i--) {
    const a = hist[i];
    const b = hist[i + 1];
    if (a.t <= targetT && b.t >= targetT) {
      const span = Math.max(1, b.t - a.t);
      const u = (targetT - a.t) / span;
      return {
        x: a.x + (b.x - a.x) * u,
        z: a.z + (b.z - a.z) * u,
      };
    }
  }

  return { x: hist[0].x, z: hist[0].z };
}
