import * as THREE from 'three';
import {
  BOARD_W,
  BOARD_D,
  COLS,
  ROWS,
  ROW_LABELS,
  padXZ,
  COMPONENT_ANCHORS,
  STANDOFF_POSITIONS,
} from './boardLayout';

function makeTexture(canvas, { srgb = true, repeat = false } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  tex.needsUpdate = true;
  return tex;
}

function boardToPx(x, z, w, h) {
  return [((x + BOARD_W / 2) / BOARD_W) * w, ((z + BOARD_D / 2) / BOARD_D) * h];
}

/**
 * 1. Fiberglass Perfboard Textures (Albedo + Roughness + Bump)
 */
export function createPerfboardTextures() {
  const W = 2048;
  const H = 1265;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = W;
  colorCanvas.height = H;
  const ctx = colorCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = W;
  roughCanvas.height = H;
  const rctx = roughCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = W;
  bumpCanvas.height = H;
  const bctx = bumpCanvas.getContext('2d');

  ctx.fillStyle = '#1F4E3D';
  ctx.fillRect(0, 0, W, H);
  rctx.fillStyle = 'rgb(174, 174, 174)';
  rctx.fillRect(0, 0, W, H);
  bctx.fillStyle = 'rgb(80, 80, 80)';
  bctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
  ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 12) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y < H; y += 12) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(232, 227, 213, 0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(26, 26, W - 52, H - 52);

  ctx.fillStyle = 'rgba(237, 232, 220, 0.85)';
  ctx.font = '600 18px "IBM Plex Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('KA-EEE-WB01 // REV 3.0 // BMSCE BENGALURU', 135, H - 52);
  ctx.textAlign = 'right';
  ctx.fillText('FR4-1.6MM // Cu-OSP // 20x10 MATRIX', W - 135, H - 52);

  const padOuterR = 19;
  const padHoleR = 7.5;

  for (let c = 1; c <= COLS; c++) {
    for (let r = 0; r < ROWS; r++) {
      const [lx, lz] = padXZ(c, r);
      const [px, py] = boardToPx(lx, lz, W, H);

      const grad = ctx.createRadialGradient(px - 2, py - 2, padHoleR, px, py, padOuterR);
      grad.addColorStop(0, '#E3B96E');
      grad.addColorStop(0.7, '#D4A359');
      grad.addColorStop(1, '#9E7334');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(px, py, padOuterR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#11261E';
      ctx.beginPath();
      ctx.arc(px, py, padHoleR, 0, Math.PI * 2);
      ctx.fill();

      rctx.fillStyle = 'rgb(64, 64, 64)';
      rctx.beginPath();
      rctx.arc(px, py, padOuterR, 0, Math.PI * 2);
      rctx.fill();
      rctx.fillStyle = 'rgb(220, 220, 220)';
      rctx.beginPath();
      rctx.arc(px, py, padHoleR, 0, Math.PI * 2);
      rctx.fill();

      bctx.fillStyle = 'rgb(185, 185, 185)';
      bctx.beginPath();
      bctx.arc(px, py, padOuterR, 0, Math.PI * 2);
      bctx.fill();
      bctx.fillStyle = 'rgb(10, 10, 10)';
      bctx.beginPath();
      bctx.arc(px, py, padHoleR, 0, Math.PI * 2);
      bctx.fill();
    }
  }

  ctx.fillStyle = '#EDE8DC';
  ctx.font = '600 20px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let c = 1; c <= COLS; c++) {
    const [lx] = padXZ(c, 0);
    const [px] = boardToPx(lx, 0, W, H);
    const [, topPy] = boardToPx(lx, -1.72, W, H);
    const [, botPy] = boardToPx(lx, 1.72, W, H);
    ctx.fillText(String(c), px, topPy);
    ctx.fillText(String(c), px, botPy);
  }

  for (let r = 0; r < ROWS; r++) {
    const [, lz] = padXZ(1, r);
    const [leftPx, py] = boardToPx(-3.03, lz, W, H);
    const [rightPx] = boardToPx(3.03, lz, W, H);
    ctx.fillText(ROW_LABELS[r], leftPx, py);
    ctx.fillText(ROW_LABELS[r], rightPx, py);
  }

  for (const [sx, sz] of STANDOFF_POSITIONS) {
    const [px, py] = boardToPx(sx, sz, W, H);
    ctx.fillStyle = '#D4A359';
    ctx.beginPath();
    ctx.arc(px, py, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#182E25';
    ctx.beginPath();
    ctx.arc(px, py, 16, 0, Math.PI * 2);
    ctx.fill();
  }

  Object.entries(COMPONENT_ANCHORS).forEach(([id, anchor]) => {
    const { x, z, w, d, label, labelPos = 'top-left' } = anchor.silkBox;
    const [px, py] = boardToPx(x, z, W, H);
    const pw = (w / BOARD_W) * W;
    const pd = (d / BOARD_D) * H;

    ctx.fillStyle = 'rgba(17, 44, 34, 0.42)';
    ctx.fillRect(px, py, pw, pd);

    ctx.strokeStyle = '#EDE8DC';
    ctx.lineWidth = 3.2;
    ctx.strokeRect(px, py, pw, pd);

    const tick = 14;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(px, py + tick);
    ctx.lineTo(px, py);
    ctx.lineTo(px + tick, py);
    ctx.moveTo(px + pw - tick, py);
    ctx.lineTo(px + pw, py);
    ctx.lineTo(px + pw, py + tick);
    ctx.stroke();

    ctx.fillStyle = '#EDE8DC';
    ctx.font = '700 18px "IBM Plex Mono", monospace';
    if (labelPos === 'bottom-left') {
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText(label, px + 10, py + pd - 8);
    } else if (labelPos === 'bottom-right') {
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillText(label, px + pw - 10, py + pd - 8);
    } else if (labelPos === 'top-right') {
      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';
      ctx.fillText(label, px + pw - 10, py + 8);
    } else {
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(label, px + 10, py + 8);
    }

    if (id === 'vin') {
      const [plusX, plusY] = boardToPx(-1.74, -0.58, W, H);
      const [swX, swY] = boardToPx(-1.42, -1.24, W, H);
      ctx.fillStyle = '#EDE8DC';
      ctx.font = '700 22px "IBM Plex Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText('+', plusX - 18, plusY);
      ctx.fillText('−', plusX - 18, plusY + 46);
      ctx.font = '600 16px "IBM Plex Mono", monospace';
      ctx.fillText('ON  OFF', swX - 38, swY);
    }

    if (id === 'u1') {
      const [ucx, ucy] = boardToPx(0, -0.02, W, H);
      const span = 142;
      const offsets = [-63, -21, 21, 63];
      ctx.fillStyle = '#D4A359';
      offsets.forEach((off) => {
        ctx.fillRect(ucx + off - 9, ucy - span - 14, 18, 28);
        ctx.fillRect(ucx + off - 9, ucy + span - 14, 18, 28);
        ctx.fillRect(ucx - span - 14, ucy + off - 9, 28, 18);
        ctx.fillRect(ucx + span - 14, ucy + off - 9, 28, 18);
      });
      ctx.fillStyle = '#EDE8DC';
      ctx.beginPath();
      ctx.arc(ucx - 118, ucy - 118, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    if (id === 'c1c2') {
      const [c1x, c1y] = boardToPx(-0.35, 1.22, W, H);
      const [c2x, c2y] = boardToPx(0.28, 1.22, W, H);
      ctx.strokeStyle = '#EDE8DC';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(c1x, c1y, 58, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(c2x, c2y, 44, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = '700 20px "IBM Plex Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText('+', c1x - 68, c1y - 46);
      ctx.fillText('+', c2x - 54, c2y - 36);
    }

    if (id === 'skills') {
      ctx.font = '600 16px "IBM Plex Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      const [r1x, r1y] = boardToPx(-2.74, 0.56, W, H);
      ctx.fillText('R1', r1x, r1y);
      ctx.fillText('R2', r1x, r1y + 66);
      ctx.fillText('R3', r1x, r1y + 132);
      ctx.fillText('R4', r1x, r1y + 198);
      const [potX, potY] = boardToPx(-1.38, 1.48, W, H);
      ctx.fillText('POT1 10K', potX, potY);
    }
  });

  return {
    map: makeTexture(colorCanvas, { srgb: true }),
    roughnessMap: makeTexture(roughCanvas, { srgb: false }),
    bumpMap: makeTexture(bumpCanvas, { srgb: false }),
  };
}

/**
 * 2. Warm Wood-Grain Workbench Texture (#5C4033)
 */
export function createWoodDeskTexture() {
  const S = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#5C4033';
  ctx.fillRect(0, 0, S, S);

  const plankCount = 6;
  const plankH = S / plankCount;
  for (let p = 0; p < plankCount; p++) {
    const y0 = p * plankH;
    const toneShift = p % 2 === 0 ? 6 : -6;
    ctx.fillStyle = `rgb(${92 + toneShift}, ${64 + toneShift}, ${51 + toneShift})`;
    ctx.fillRect(0, y0, S, plankH);

    for (let i = 0; i < 120; i++) {
      const gy = y0 + ((i * 37) % plankH);
      const alpha = 0.045 + (i % 7) * 0.012;
      ctx.strokeStyle =
        i % 2 === 0 ? `rgba(34, 21, 15, ${alpha})` : `rgba(130, 93, 72, ${alpha * 0.85})`;
      ctx.lineWidth = 1 + (i % 3);
      ctx.beginPath();
      ctx.moveTo(0, gy);
      for (let x = 0; x <= S; x += 64) {
        const wave = Math.sin((x + p * 180 + i * 29) * 0.012) * 4;
        ctx.lineTo(x, gy + wave);
      }
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(28, 17, 12, 0.48)';
    ctx.fillRect(0, y0, S, 2.5);
  }

  return makeTexture(canvas, { srgb: true, repeat: true });
}

/**
 * 3. Upgraded Anti-Static ESD Soldering Mat Texture (#2A2E30)
 *    - Crisp 10mm & 50mm technical grid lines
 *    - Ruler markings along bottom edge (0–40 cm)
 *    - Molded small-parts compartment markings along top edge
 */
export function createEsdMatTexture() {
  const W = 2048;
  const H = 1280;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#2A2E30';
  ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 9000; i++) {
    const x = (i * 7919) % W;
    const y = (i * 104729) % H;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.024)' : 'rgba(0,0,0,0.065)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Top molded tray zone strip background
  ctx.fillStyle = '#232729';
  ctx.fillRect(40, 26, W - 80, 112);
  ctx.strokeStyle = 'rgba(185, 195, 200, 0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 26, W - 80, 112);

  // Compartment markings along top edge
  const trayLabels = ['M3 BRASS', '0805 SMD', 'CERAMIC CAPS', 'LEDs 5MM', 'FASTENERS', 'JUMPERS'];
  const trayW = (W - 80) / trayLabels.length;
  ctx.font = '600 18px "IBM Plex Mono", monospace';
  ctx.fillStyle = 'rgba(198, 208, 212, 0.45)';
  ctx.textAlign = 'center';
  trayLabels.forEach((lbl, idx) => {
    const tx = 40 + idx * trayW;
    ctx.strokeRect(tx + 6, 32, trayW - 12, 100);
    ctx.fillText(lbl, tx + trayW / 2, 54);
  });

  // Main working grid area
  const gridTop = 160;
  const gridBot = H - 108;
  const gridLeft = 56;
  const gridRight = W - 56;
  const step = 44;

  // Minor 10mm grid
  ctx.strokeStyle = 'rgba(182, 194, 198, 0.085)';
  ctx.lineWidth = 1;
  for (let x = gridLeft; x <= gridRight; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, gridTop);
    ctx.lineTo(x, gridBot);
    ctx.stroke();
  }
  for (let y = gridTop; y <= gridBot; y += step) {
    ctx.beginPath();
    ctx.moveTo(gridLeft, y);
    ctx.lineTo(gridRight, y);
    ctx.stroke();
  }

  // Major 50mm grid
  ctx.strokeStyle = 'rgba(195, 206, 210, 0.17)';
  ctx.lineWidth = 1.6;
  for (let x = gridLeft; x <= gridRight; x += step * 5) {
    ctx.beginPath();
    ctx.moveTo(x, gridTop);
    ctx.lineTo(x, gridBot);
    ctx.stroke();
  }
  for (let y = gridTop; y <= gridBot; y += step * 5) {
    ctx.beginPath();
    ctx.moveTo(gridLeft, y);
    ctx.lineTo(gridRight, y);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(198, 208, 212, 0.28)';
  ctx.lineWidth = 3;
  ctx.strokeRect(gridLeft, gridTop, gridRight - gridLeft, gridBot - gridTop);

  // Crisp millimeter/centimeter ruler along bottom edge
  const rulerY = H - 72;
  ctx.strokeStyle = 'rgba(216, 224, 226, 0.58)';
  ctx.fillStyle = 'rgba(216, 224, 226, 0.62)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(gridLeft, rulerY);
  ctx.lineTo(gridRight, rulerY);
  ctx.stroke();

  const mmStep = (gridRight - gridLeft) / 400; // 40 cm
  ctx.font = '600 18px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  for (let mm = 0; mm <= 400; mm += 5) {
    const rx = gridLeft + mm * mmStep;
    const isCm = mm % 10 === 0;
    const is5Cm = mm % 50 === 0;
    const tickH = is5Cm ? 24 : isCm ? 16 : 9;
    ctx.beginPath();
    ctx.moveTo(rx, rulerY);
    ctx.lineTo(rx, rulerY + tickH);
    ctx.stroke();
    if (is5Cm) {
      ctx.fillText(String(mm / 10), rx, rulerY + 42);
    }
  }

  ctx.font = '600 19px "IBM Plex Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(205, 212, 214, 0.45)';
  ctx.fillText('ESD SAFE WORKSURFACE // 10^6–10^9 OHM // CM SCALE', gridLeft, H - 16);
  ctx.textAlign = 'right';
  ctx.fillText('GROUNDED // BENCH-01', gridRight, H - 16);

  return makeTexture(canvas, { srgb: true });
}

/**
 * 4. 16x2 Character LCD Controller
 */
const FONT_5X7 = {
  A: [0b01110, 0b10001, 0b10001, 0b11111, 0b10001, 0b10001, 0b10001],
  B: [0b11110, 0b10001, 0b10001, 0b11110, 0b10001, 0b10001, 0b11110],
  C: [0b01110, 0b10001, 0b10000, 0b10000, 0b10000, 0b10001, 0b01110],
  D: [0b11100, 0b10010, 0b10001, 0b10001, 0b10001, 0b10010, 0b11100],
  E: [0b11111, 0b10000, 0b10000, 0b11110, 0b10000, 0b10000, 0b11111],
  F: [0b11111, 0b10000, 0b10000, 0b11110, 0b10000, 0b10000, 0b10000],
  G: [0b01110, 0b10001, 0b10000, 0b10111, 0b10001, 0b10001, 0b01110],
  H: [0b10001, 0b10001, 0b10001, 0b11111, 0b10001, 0b10001, 0b10001],
  I: [0b01110, 0b00100, 0b00100, 0b00100, 0b00100, 0b00100, 0b01110],
  J: [0b00111, 0b00010, 0b00010, 0b00010, 0b10010, 0b10010, 0b01100],
  K: [0b10001, 0b10010, 0b10100, 0b11000, 0b10100, 0b10010, 0b10001],
  L: [0b10000, 0b10000, 0b10000, 0b10000, 0b10000, 0b10000, 0b11111],
  M: [0b10001, 0b11011, 0b10101, 0b10101, 0b10001, 0b10001, 0b10001],
  N: [0b10001, 0b11001, 0b10101, 0b10011, 0b10001, 0b10001, 0b10001],
  O: [0b01110, 0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b01110],
  P: [0b11110, 0b10001, 0b10001, 0b11110, 0b10000, 0b10000, 0b10000],
  Q: [0b01110, 0b10001, 0b10001, 0b10001, 0b10101, 0b10010, 0b01101],
  R: [0b11110, 0b10001, 0b10001, 0b11110, 0b10100, 0b10010, 0b10001],
  S: [0b01111, 0b10000, 0b10000, 0b01110, 0b00001, 0b00001, 0b11110],
  T: [0b11111, 0b00100, 0b00100, 0b00100, 0b00100, 0b00100, 0b00100],
  U: [0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b01110],
  V: [0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b01010, 0b00100],
  W: [0b10001, 0b10001, 0b10001, 0b10101, 0b10101, 0b11011, 0b10001],
  X: [0b10001, 0b10001, 0b01010, 0b00100, 0b01010, 0b10001, 0b10001],
  Y: [0b10001, 0b10001, 0b01010, 0b00100, 0b00100, 0b00100, 0b00100],
  Z: [0b11111, 0b00001, 0b00010, 0b00100, 0b01000, 0b10000, 0b11111],
  '0': [0b01110, 0b10011, 0b10101, 0b10101, 0b11001, 0b10001, 0b01110],
  '1': [0b00100, 0b01100, 0b00100, 0b00100, 0b00100, 0b00100, 0b01110],
  '2': [0b01110, 0b10001, 0b00001, 0b00110, 0b01000, 0b10000, 0b11111],
  '3': [0b11110, 0b00001, 0b00001, 0b01110, 0b00001, 0b00001, 0b11110],
  '4': [0b00010, 0b00110, 0b01010, 0b10010, 0b11111, 0b00010, 0b00010],
  '5': [0b11111, 0b10000, 0b11110, 0b00001, 0b00001, 0b10001, 0b01110],
  '6': [0b00110, 0b01000, 0b10000, 0b11110, 0b10001, 0b10001, 0b01110],
  '7': [0b11111, 0b00001, 0b00010, 0b00100, 0b01000, 0b01000, 0b01000],
  '8': [0b01110, 0b10001, 0b10001, 0b01110, 0b10001, 0b10001, 0b01110],
  '9': [0b01110, 0b10001, 0b10001, 0b01111, 0b00001, 0b00010, 0b01100],
  '/': [0b00001, 0b00010, 0b00010, 0b00100, 0b01000, 0b01000, 0b10000],
  '.': [0b00000, 0b00000, 0b00000, 0b00000, 0b00000, 0b01100, 0b01100],
  '-': [0b00000, 0b00000, 0b00000, 0b11111, 0b00000, 0b00000, 0b00000],
  ':': [0b00000, 0b01100, 0b01100, 0b00000, 0b01100, 0b01100, 0b00000],
  ' ': [0, 0, 0, 0, 0, 0, 0],
};

export function createLcdDisplayController() {
  const W = 768;
  const H = 256;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const texture = makeTexture(canvas, { srgb: true });

  const update = (poweredOn, line1 = 'BMSCE // EEE', line2 = 'BENGALURU') => {
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    if (poweredOn) {
      bgGrad.addColorStop(0, '#648540');
      bgGrad.addColorStop(0.5, '#5B7A3A');
      bgGrad.addColorStop(1, '#526F34');
    } else {
      bgGrad.addColorStop(0, '#3C4731');
      bgGrad.addColorStop(1, '#323B29');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(20, 28, 12, 0.45)';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, W - 10, H - 10);

    const cols = 16;
    const rows = 2;
    const marginX = 38;
    const marginY = 34;
    const cellW = (W - marginX * 2) / cols;
    const cellH = (H - marginY * 2) / rows;
    const lines = [
      line1.toUpperCase().padEnd(16, ' ').slice(0, 16),
      line2.toUpperCase().padEnd(16, ' ').slice(0, 16),
    ];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = marginX + c * cellW;
        const cy = marginY + r * cellH;
        const ch = lines[r][c] || ' ';
        const glyph = FONT_5X7[ch] || FONT_5X7[' '];

        const padX = 5;
        const padY = 8;
        const dotW = (cellW - padX * 2) / 5;
        const dotH = (cellH - padY * 2) / 8;

        for (let py = 0; py < 7; py++) {
          const rowBits = glyph[py];
          for (let px = 0; px < 5; px++) {
            const on = poweredOn && Boolean((rowBits >> (4 - px)) & 1);
            ctx.fillStyle = on
              ? '#1B2810'
              : poweredOn
                ? 'rgba(34, 48, 20, 0.14)'
                : 'rgba(24, 30, 18, 0.12)';
            ctx.fillRect(cx + padX + px * dotW, cy + padY + py * dotH, dotW - 1.4, dotH - 1.4);
          }
        }
      }
    }
    texture.needsUpdate = true;
  };

  update(true);
  return { texture, update };
}

/**
 * 5. Working Digital Multimeter LCD Controller (supports Continuity Beep indicator)
 */
export function createMultimeterScreenController() {
  const W = 512;
  const H = 320;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const texture = makeTexture(canvas, { srgb: true });

  const update = (
    { value = '---', unit = '', sub = 'READY // STBY', mode = 'AUTO', beep = false } = {},
    poweredOn = true
  ) => {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#96A387');
    grad.addColorStop(1, '#849176');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(32, 38, 28, 0.35)';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, W - 8, H - 8);

    ctx.fillStyle = '#1E251A';
    ctx.font = '700 22px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(beep ? 'BEEP ♪  CONT' : poweredOn ? 'AUTO  DC/RMS' : 'AUTO  STBY', 24, 38);

    ctx.textAlign = 'right';
    ctx.fillText(mode, W - 24, 38);

    ctx.fillStyle = 'rgba(30, 37, 26, 0.25)';
    ctx.fillRect(22, 54, W - 44, 2);

    ctx.fillStyle = '#181F15';
    ctx.font = '700 112px "IBM Plex Mono", monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(value, W - 122, 148);

    ctx.font = '700 40px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(unit, W - 108, 162);

    const tickCount = 24;
    const activeTicks = value === '---' ? 2 : beep ? 24 : poweredOn ? 16 : 4;
    for (let i = 0; i < tickCount; i++) {
      ctx.fillStyle = i < activeTicks ? '#1C2418' : 'rgba(28, 36, 24, 0.16)';
      ctx.fillRect(24 + i * 19.5, 232, 12, 18);
    }

    ctx.fillStyle = '#1E251A';
    ctx.font = '600 24px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(sub, 24, 284);

    texture.needsUpdate = true;
  };

  update({ value: '9.02', unit: 'V', sub: 'BENCH // STANDBY', mode: 'V_DC' }, true);
  return { texture, update };
}

/**
 * 6. STM32F4, 9V Battery, and Electrolytic Capacitor Textures
 */
export function createIcTopTexture() {
  const S = 512;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#232528';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.06)';
    ctx.fillRect((i * 3571) % S, (i * 8191) % S, 2, 2);
  }
  ctx.fillStyle = '#16181A';
  ctx.beginPath();
  ctx.arc(82, 82, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(220, 215, 204, 0.35)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#DAD4C8';
  ctx.font = '700 44px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('STM32F4', S / 2, 210);
  ctx.fillStyle = '#B8B2A6';
  ctx.font = '600 26px "IBM Plex Mono", monospace';
  ctx.fillText('07VGT6 // ARM', S / 2, 265);
  ctx.fillText('U1 · PROJECTS', S / 2, 320);
  ctx.fillStyle = '#8F8A7F';
  ctx.font = '500 22px "IBM Plex Mono", monospace';
  ctx.fillText('KA-26  BLR', S / 2, 410);

  return makeTexture(canvas, { srgb: true });
}

export function createBatteryWrapTexture() {
  const S = 512;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#7A2E3A';
  ctx.fillRect(0, 0, S, S);
  ctx.fillStyle = '#C99B49';
  ctx.fillRect(0, 0, S, 86);
  ctx.fillStyle = '#1E1F22';
  ctx.fillRect(0, 86, S, 14);

  ctx.fillStyle = '#2A1216';
  ctx.font = '700 38px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('9V  DC', S / 2, 56);

  ctx.fillStyle = '#F2ECE1';
  ctx.font = '700 34px "IBM Plex Mono", monospace';
  ctx.fillText('ALKALINE', S / 2, 210);
  ctx.font = '600 24px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#E5C691';
  ctx.fillText('EEE BENCH CELL', S / 2, 260);
  ctx.fillText('V_in // PROFILE', S / 2, 320);
  ctx.fillStyle = '#F2ECE1';
  ctx.font = '700 40px "IBM Plex Mono", monospace';
  ctx.fillText('+          −', S / 2, 440);

  return makeTexture(canvas, { srgb: true });
}

export function createCapacitorWrapTexture(capLabel = '470µF', voltLabel = '25V') {
  const W = 512;
  const H = 256;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#2F5D73';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(60, 0, 74, H);
  ctx.fillStyle = '#243C4A';
  ctx.font = '700 40px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  for (let y = 42; y < H; y += 64) ctx.fillText('−', 97, y);

  ctx.fillStyle = '#EAE6DC';
  ctx.font = '700 36px "IBM Plex Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(capLabel, 175, 110);
  ctx.font = '600 28px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#BFD2DC';
  ctx.fillText(`${voltLabel}  105°C`, 175, 165);

  return makeTexture(canvas, { srgb: true });
}

/**
 * 7. Open Two-Page Spiral Engineering Notebook Textures (Club Activities & Circuit Log)
 */
export function createOpenNotebookTextures() {
  const W = 512;
  const H = 680;

  const drawGridBase = (ctx, marginRight = false) => {
    ctx.fillStyle = '#F3EEE2';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(72, 110, 128, 0.22)';
    ctx.lineWidth = 1;
    for (let x = 24; x < W; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 24; y < H; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(155, 65, 65, 0.34)';
    ctx.lineWidth = 2;
    const mx = marginRight ? W - 64 : 64;
    ctx.beginPath();
    ctx.moveTo(mx, 0);
    ctx.lineTo(mx, H);
    ctx.stroke();
  };

  // Left Page: Clubs & UbuCon India 2026 notes
  const leftCanvas = document.createElement('canvas');
  leftCanvas.width = W;
  leftCanvas.height = H;
  const lctx = leftCanvas.getContext('2d');
  drawGridBase(lctx, false);

  lctx.fillStyle = '#7A2E3A';
  lctx.font = '700 22px "IBM Plex Mono", monospace';
  lctx.fillText('CAMPUS & CLUBS LOG', 82, 58);

  lctx.fillStyle = '#25292E';
  lctx.font = '600 17px "IBM Plex Mono", monospace';
  lctx.fillText('[x] UbuCon India 2026', 82, 112);
  lctx.font = '500 15px "IBM Plex Mono", monospace';
  lctx.fillStyle = '#4A4E54';
  lctx.fillText('    Student Coordinator', 82, 138);
  lctx.fillText('    Tracks & Volunteers', 82, 162);

  lctx.fillStyle = '#25292E';
  lctx.font = '600 17px "IBM Plex Mono", monospace';
  lctx.fillText('[x] EEE / IEEE Club Ops', 82, 214);
  lctx.font = '500 15px "IBM Plex Mono", monospace';
  lctx.fillStyle = '#4A4E54';
  lctx.fillText('    STM32 Bring-Up Lab', 82, 240);
  lctx.fillText('    Fest Tech Coordination', 82, 264);

  // Hand-drawn op-amp / bridge sketch on left page
  lctx.strokeStyle = '#2F5D73';
  lctx.lineWidth = 2.5;
  lctx.beginPath();
  lctx.moveTo(120, 360);
  lctx.lineTo(120, 480);
  lctx.lineTo(250, 420);
  lctx.closePath();
  lctx.moveTo(250, 420);
  lctx.lineTo(360, 420);
  lctx.moveTo(120, 390);
  lctx.lineTo(88, 390);
  lctx.moveTo(120, 450);
  lctx.lineTo(88, 450);
  lctx.stroke();

  lctx.fillStyle = '#2F5D73';
  lctx.font = '600 15px "IBM Plex Mono", monospace';
  lctx.fillText('BENCH WORKSHOP SKETCH', 110, 530);

  // Right Page: 9-Bus & EV notes
  const rightCanvas = document.createElement('canvas');
  rightCanvas.width = W;
  rightCanvas.height = H;
  const rctx = rightCanvas.getContext('2d');
  drawGridBase(rctx, true);

  rctx.fillStyle = '#1F4E3D';
  rctx.font = '700 22px "IBM Plex Mono", monospace';
  rctx.fillText('BMSCE EEE // FIELD NOTES', 44, 58);

  rctx.fillStyle = '#2B3035';
  rctx.font = '500 16px "IBM Plex Mono", monospace';
  rctx.fillText('1. 9-BUS FAULT: Z_bus = Y_bus^-1', 44, 112);
  rctx.fillText('   pandapower vs IEC 60909', 44, 140);
  rctx.fillText('2. EV 2W HARNESS + RELAY TRIP', 44, 194);
  rctx.fillText('   ICS712 I_fault > trip_lim', 44, 222);

  rctx.strokeStyle = '#2E353B';
  rctx.lineWidth = 2.5;
  rctx.strokeRect(64, 290, 320, 178);
  rctx.beginPath();
  rctx.moveTo(104, 378);
  rctx.lineTo(344, 378);
  rctx.moveTo(148, 338);
  rctx.lineTo(148, 418);
  rctx.moveTo(224, 338);
  rctx.lineTo(224, 418);
  rctx.moveTo(300, 338);
  rctx.lineTo(300, 418);
  rctx.stroke();

  rctx.fillStyle = '#7A2E3A';
  rctx.font = '600 15px "IBM Plex Mono", monospace';
  rctx.fillText('BUS-1      BUS-5      BUS-9', 96, 328);
  rctx.fillStyle = '#3F474E';
  rctx.fillText('CLICK NOTEBOOK -> CLUBS LOG', 66, 530);

  return {
    leftMap: makeTexture(leftCanvas, { srgb: true }),
    rightMap: makeTexture(rightCanvas, { srgb: true }),
  };
}

/**
 * 8. Handwritten-Style Sticky Note Canvas Texture
 */
export function createStickyNoteTexture(bgColor = '#E3C76E', title = 'OUTREACH', lines = []) {
  const S = 320;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, S, S);

  // Subtle adhesive top strip darker shade
  ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
  ctx.fillRect(0, 0, S, 42);

  // Subtle paper border
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.12)';
  ctx.lineWidth = 3;
  ctx.strokeRect(2, 2, S - 4, S - 4);

  ctx.fillStyle = '#252320';
  ctx.font = '700 24px "IBM Plex Mono", monospace';
  ctx.fillText(title, 22, 78);

  ctx.fillStyle = 'rgba(37, 35, 32, 0.35)';
  ctx.fillRect(22, 94, S - 44, 2);

  ctx.fillStyle = '#2D2A26';
  ctx.font = '500 20px "IBM Plex Mono", monospace';
  lines.forEach((line, idx) => {
    ctx.fillText(line, 22, 138 + idx * 38);
  });

  return makeTexture(canvas, { srgb: true });
}

/**
 * 9. Natural Cork Coaster Texture
 */
export function createCorkTexture() {
  const S = 256;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#A87C4F';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 2400; i++) {
    const x = (i * 3571) % S;
    const y = (i * 8191) % S;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(62, 38, 18, 0.28)' : 'rgba(215, 178, 132, 0.24)';
    ctx.fillRect(x, y, 3, 2);
  }
  ctx.strokeStyle = 'rgba(84, 52, 26, 0.35)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(S / 2, S / 2, S * 0.34, 0, Math.PI * 2);
  ctx.stroke();

  return makeTexture(canvas, { srgb: true });
}

/**
 * 10. Benchtop Digital Oscilloscope Live Animated Waveform Controller
 */
export function createOscilloscopeScreenController() {
  const W = 512;
  const H = 340;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const texture = makeTexture(canvas, { srgb: true });

  const update = (modeObj, phase = 0) => {
    // Classic muted CRT/LCD phosphor slate-teal background (no neon cyberpunk glow)
    ctx.fillStyle = '#182420';
    ctx.fillRect(0, 0, W, H);

    // 10x8 graticule divisions
    const cols = 10;
    const rows = 8;
    const padX = 16;
    const padTop = 44;
    const padBot = 36;
    const plotW = W - padX * 2;
    const plotH = H - padTop - padBot;

    ctx.strokeStyle = 'rgba(130, 170, 145, 0.16)';
    ctx.lineWidth = 1;
    for (let c = 0; c <= cols; c++) {
      const x = padX + (c / cols) * plotW;
      ctx.beginPath();
      ctx.moveTo(x, padTop);
      ctx.lineTo(x, padTop + plotH);
      ctx.stroke();
    }
    for (let r = 0; r <= rows; r++) {
      const y = padTop + (r / rows) * plotH;
      ctx.beginPath();
      ctx.moveTo(padX, y);
      ctx.lineTo(padX + plotW, y);
      ctx.stroke();
    }

    // Center crosshair axes
    ctx.strokeStyle = 'rgba(155, 195, 165, 0.30)';
    ctx.beginPath();
    ctx.moveTo(padX, padTop + plotH / 2);
    ctx.lineTo(padX + plotW, padTop + plotH / 2);
    ctx.moveTo(padX + plotW / 2, padTop);
    ctx.lineTo(padX + plotW / 2, padTop + plotH);
    ctx.stroke();

    // Top status banner
    ctx.fillStyle = '#D2DFC8';
    ctx.font = '700 18px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`CH1: ${modeObj.label}`, padX + 4, 27);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#D9B15F';
    ctx.fillText(`${modeObj.freq}  ${modeObj.vpp}`, W - padX - 4, 27);

    // Animated waveform trace (muted warm phosphor green-gold)
    const midY = padTop + plotH / 2;
    const amp = plotH * 0.34;
    ctx.strokeStyle = '#92C982';
    ctx.lineWidth = 4;
    ctx.beginPath();

    const samples = 180;
    const cycles = modeObj.id === 'pwm' ? 3.5 : 3.0;
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      const x = padX + u * plotW;
      const t = u * cycles + phase;
      const frac = t - Math.floor(t);
      let yNorm = 0;

      if (modeObj.id === 'sine') {
        yNorm = Math.sin(t * Math.PI * 2);
      } else if (modeObj.id === 'square') {
        yNorm = frac < 0.5 ? 1 : -1;
      } else if (modeObj.id === 'pwm') {
        yNorm = frac < 0.35 ? 1 : -1;
      } else {
        // triangle
        yNorm = 1 - 4 * Math.abs(Math.round(t - 0.25) - (t - 0.25));
      }

      const y = midY - yNorm * amp;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Bottom trigger strip
    ctx.fillStyle = '#9EB5A3';
    ctx.font = '600 16px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(modeObj.sub, padX + 4, H - 12);
    ctx.textAlign = 'right';
    ctx.fillText('CLICK TO CYCLE WAVE', W - padX - 4, H - 12);

    texture.needsUpdate = true;
  };

  return { texture, update };
}

/**
 * 11. Benchtop DC Power Supply 7-Segment LED Readout Controller
 */
export function createPsuDisplayController() {
  const W = 512;
  const H = 220;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const texture = makeTexture(canvas, { srgb: true });

  const update = (psuObj) => {
    const isOn = psuObj.volts > 0;
    ctx.fillStyle = '#141212';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#2F2C2A';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, W - 6, H - 6);

    // Header labels
    ctx.fillStyle = '#8F8A82';
    ctx.font = '600 18px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('CH1 VOLTAGE', 28, 34);
    ctx.fillText('CURRENT LIMIT', 280, 34);

    // Voltage 7-segment style display (warm amber-red)
    ctx.fillStyle = isOn ? '#E35B3D' : '#4E2A23';
    ctx.font = '700 84px "IBM Plex Mono", monospace';
    ctx.fillText(psuObj.label, 24, 134);
    ctx.font = '700 34px "IBM Plex Mono", monospace';
    ctx.fillText('V', 228, 134);

    // Current 7-segment style display (warm ochre)
    ctx.fillStyle = isOn ? '#E0A33B' : '#4E3C20';
    ctx.font = '700 84px "IBM Plex Mono", monospace';
    ctx.fillText(psuObj.amps, 276, 134);
    ctx.font = '700 34px "IBM Plex Mono", monospace';
    ctx.fillText('A', 478, 134);

    // Status bar
    ctx.fillStyle = isOn ? '#99B87A' : '#78736C';
    ctx.font = '600 19px "IBM Plex Mono", monospace';
    ctx.fillText(isOn ? `CV ACTIVE // ${psuObj.status}` : 'STANDBY // OUTPUT OFF', 28, 192);

    texture.needsUpdate = true;
  };

  return { texture, update };
}

/**
 * 12. 400-Point Mini Solderless Breadboard Texture
 */
export function createBreadboardTexture() {
  const W = 768;
  const H = 512;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Classic cream-white ABS body (#EAE4D7)
  ctx.fillStyle = '#EAE4D7';
  ctx.fillRect(0, 0, W, H);

  // Red & Blue power rail stripes top & bottom
  ctx.fillStyle = '#B8433E';
  ctx.fillRect(30, 26, W - 60, 6);
  ctx.fillRect(30, H - 72, W - 60, 6);
  ctx.fillStyle = '#2F618A';
  ctx.fillRect(30, 72, W - 60, 6);
  ctx.fillRect(30, H - 30, W - 60, 6);

  // Center DIP ravine groove
  ctx.fillStyle = '#D2CBB9';
  ctx.fillRect(0, H / 2 - 14, W, 28);

  // Draw 30 columns of square tie-point holes
  const cols = 30;
  const colLeft = 46;
  const colSpan = W - 92;
  const colStep = colSpan / (cols - 1);

  ctx.fillStyle = '#1D2023';
  for (let c = 0; c < cols; c++) {
    const x = colLeft + c * colStep;
    // Top & bottom power rails (grouped in 5s)
    if (c % 6 !== 5) {
      ctx.fillRect(x - 4, 40, 8, 8);
      ctx.fillRect(x - 4, 56, 8, 8);
      ctx.fillRect(x - 4, H - 62, 8, 8);
      ctx.fillRect(x - 4, H - 46, 8, 8);
    }
    // 5 rows top half (a-e) & 5 rows bottom half (f-j)
    for (let r = 0; r < 5; r++) {
      ctx.fillRect(x - 4.5, 114 + r * 24, 9, 9);
      ctx.fillRect(x - 4.5, H / 2 + 34 + r * 24, 9, 9);
    }
  }

  return makeTexture(canvas, { srgb: true });
}

/**
 * 13. Vernier Caliper Scale & Tiny Digital Readout Controller
 */
export function createCaliperScaleTexture() {
  const W = 1024;
  const H = 128;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#BEC6CE';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#31363B';
  ctx.lineWidth = 2;
  ctx.font = '600 18px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#25292E';
  ctx.textAlign = 'center';

  for (let mm = 0; mm <= 150; mm++) {
    const x = 36 + (mm / 150) * (W - 72);
    const isCm = mm % 10 === 0;
    const is5 = mm % 5 === 0;
    const h = isCm ? 34 : is5 ? 24 : 14;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
    if (isCm && mm <= 140) {
      ctx.fillText(String(mm), x, 58);
    }
  }

  return makeTexture(canvas, { srgb: true });
}

export function createCaliperLcdController() {
  const W = 256;
  const H = 128;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const texture = makeTexture(canvas, { srgb: true });

  const update = (mmText = '12.4') => {
    ctx.fillStyle = '#8F9B80';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#262C22';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, W - 6, H - 6);
    ctx.fillStyle = '#181E14';
    ctx.font = '700 58px "IBM Plex Mono", monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(mmText, W - 56, H / 2 + 4);
    ctx.font = '700 22px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('mm', W - 48, H / 2 + 12);
    texture.needsUpdate = true;
  };

  update('12.4');
  return { texture, update };
}

/**
 * 14. DIY Hardware Bot Mini OLED Chest/Face Display (Warm Amber #E0A458)
 */
export function createBotOledController() {
  const W = 256;
  const H = 160;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const texture = makeTexture(canvas, { srgb: true });

  const update = (mood = 'calm', prompt = 'copper dreams...') => {
    ctx.fillStyle = '#141210';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(224, 164, 88, 0.35)';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, W - 8, H - 8);

    ctx.strokeStyle = '#E0A458';
    ctx.fillStyle = '#E0A458';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const lx = 78;
    const rx = 178;
    const ey = 62;

    if (mood === 'happy') {
      // Happy ^ ^ arcs
      ctx.lineWidth = 8;
      [lx, rx].forEach((cx) => {
        ctx.beginPath();
        ctx.moveTo(cx - 22, ey + 10);
        ctx.lineTo(cx, ey - 14);
        ctx.lineTo(cx + 22, ey + 10);
        ctx.stroke();
      });
    } else if (mood === 'blink') {
      // Resting - _ - blink lines
      ctx.lineWidth = 7;
      [lx, rx].forEach((cx) => {
        ctx.beginPath();
        ctx.moveTo(cx - 20, ey + 2);
        ctx.lineTo(cx + 20, ey + 2);
        ctx.stroke();
      });
    } else {
      // Expressive o_o eyes
      ctx.lineWidth = 6;
      [lx, rx].forEach((cx) => {
        ctx.beginPath();
        ctx.arc(cx, ey, 16, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + 3, ey - 2, 5, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Subtle mouth curve / dash
    ctx.lineWidth = 4;
    ctx.beginPath();
    if (mood === 'happy') {
      ctx.arc(W / 2, ey + 22, 12, 0.15 * Math.PI, 0.85 * Math.PI);
    } else {
      ctx.moveTo(W / 2 - 12, ey + 26);
      ctx.lineTo(W / 2 + 12, ey + 26);
    }
    ctx.stroke();

    // Poetic one-line OLED footer
    ctx.fillStyle = '#E0A458';
    ctx.font = '600 18px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(prompt, W / 2, 130);

    texture.needsUpdate = true;
  };

  update('calm', 'copper dreams...');
  return { texture, update };
}

/**
 * 15. Roaming Bot High-Luminance Dark-Glass Emoji OLED Display (512x384)
 */
export function createEmojiOledController() {
  const W = 512;
  const H = 384;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const texture = makeTexture(canvas, { srgb: true });

  const drawRoundedRect = (x, y, w, h, r) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  };

  const update = (emoji = '🤖') => {
    // 1. Deep obsidian OLED glass background
    ctx.fillStyle = '#050707';
    ctx.fillRect(0, 0, W, H);

    // 2. Soft centered radial backlight halo behind emoji
    const grad = ctx.createRadialGradient(256, 192, 16, 256, 192, 155);
    grad.addColorStop(0, 'rgba(255, 224, 160, 0.34)');
    grad.addColorStop(0.55, 'rgba(255, 190, 100, 0.12)');
    grad.addColorStop(1, 'rgba(5, 7, 7, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // 3. Crisp glowing inner bezel frame inset by 14px + bright corner L-brackets
    ctx.save();
    ctx.strokeStyle = '#FFCC7A';
    ctx.lineWidth = 4;
    ctx.shadowColor = '#FFA940';
    ctx.shadowBlur = 16;
    drawRoundedRect(14, 14, W - 28, H - 28, 18);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = '#FFE2B0';
    ctx.lineWidth = 5;
    const bLen = 28;
    const pad = 24;
    [
      [pad, pad, 1, 1],
      [W - pad, pad, -1, 1],
      [pad, H - pad, 1, -1],
      [W - pad, H - pad, -1, -1],
    ].forEach(([cx, cy, sx, sy]) => {
      ctx.beginPath();
      ctx.moveTo(cx + sx * bLen, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + sy * bLen);
      ctx.stroke();
    });

    // 4. Dual-pass 235px centered emoji (warm outer glow pass + razor-sharp crisp pass)
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '235px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.save();
    ctx.shadowColor = 'rgba(255, 235, 190, 0.85)';
    ctx.shadowBlur = 24;
    ctx.fillText(emoji, W / 2, H / 2 + 8);
    ctx.restore();

    ctx.shadowBlur = 0;
    ctx.fillText(emoji, W / 2, H / 2 + 8);

    // 5. Very subtle horizontal OLED scanlines (low alpha so glow stays bright)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
    for (let y = 0; y < H; y += 5) {
      ctx.fillRect(0, y, W, 1);
    }

    texture.needsUpdate = true;
  };

  update('🤖');
  return { texture, update };
}

/**
 * 16. High-Res Split-Screen Laptop Canvas Texture (1024x640: Linux Terminal + Windows PowerShell)
 */
export function createLaptopScreenController() {
  const W = 1024;
  const H = 640;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const texture = makeTexture(canvas, { srgb: true });

  const update = (leftLines = [], rightLines = [], cursorOn = true) => {
    const half = W / 2;

    // --- Left Half: Linux Terminal (#13161A) ---
    ctx.fillStyle = '#13161A';
    ctx.fillRect(0, 0, half, H);
    ctx.fillStyle = '#20242B';
    ctx.fillRect(0, 0, half, 42);
    ctx.fillStyle = '#E5BE67';
    ctx.font = '700 16px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('bash — ~/software-startup', 18, 21);

    ctx.font = '500 16px "IBM Plex Mono", monospace';
    const visLeft = leftLines.slice(-11);
    visLeft.forEach((line, idx) => {
      const y = 78 + idx * 46;
      ctx.fillStyle = line.startsWith('kundan@')
        ? '#7FC882'
        : line.startsWith('✓') || line.startsWith('[OK]')
          ? '#E5BE67'
          : '#DCE1E7';
      ctx.fillText(line.slice(0, 44), 18, y);
    });

    if (cursorOn) {
      const cy = 78 + Math.min(10, visLeft.length) * 46;
      ctx.fillStyle = '#7FC882';
      ctx.fillRect(18, cy - 10, 11, 20);
    }

    // --- Right Half: Windows PowerShell (#012456) ---
    ctx.fillStyle = '#012456';
    ctx.fillRect(half, 0, half, H);
    ctx.fillStyle = '#0B3B7D';
    ctx.fillRect(half, 0, half, 42);
    ctx.fillStyle = '#F2F4F8';
    ctx.font = '700 16px "IBM Plex Mono", monospace';
    ctx.fillText('Windows PowerShell', half + 18, 21);

    ctx.font = '500 16px "IBM Plex Mono", monospace';
    const visRight = rightLines.slice(-11);
    visRight.forEach((line, idx) => {
      const y = 78 + idx * 46;
      ctx.fillStyle = line.startsWith('PS ')
        ? '#F4D469'
        : line.startsWith('HEALTH') || line.startsWith('[PASS]')
          ? '#A8E29D'
          : '#F2F4F8';
      ctx.fillText(line.slice(0, 44), half + 18, y);
    });

    if (cursorOn) {
      const cy2 = 78 + Math.min(10, visRight.length) * 46;
      ctx.fillStyle = '#F4D469';
      ctx.fillRect(half + 18, cy2 - 10, 11, 20);
    }

    // Crisp center window split divider
    ctx.fillStyle = '#2F3540';
    ctx.fillRect(half - 2, 0, 4, H);

    texture.needsUpdate = true;
  };

  return { texture, update };
}

/**
 * 17. Recessed Matte-Black Chiclet Keyboard Texture
 */
export function createKeyboardTexture() {
  const W = 512;
  const H = 224;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#181A1D';
  ctx.fillRect(0, 0, W, H);

  const rows = 5;
  const cols = 14;
  const padX = 14;
  const padY = 14;
  const keyW = (W - padX * 2) / cols;
  const keyH = (H - padY * 2) / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // Spacebar span on bottom row
      if (r === 4 && c >= 4 && c <= 9) {
        if (c === 4) {
          ctx.fillStyle = '#26292E';
          ctx.fillRect(padX + c * keyW + 2, padY + r * keyH + 3, keyW * 6 - 4, keyH - 6);
        }
        continue;
      }
      ctx.fillStyle = '#272A2F';
      ctx.fillRect(padX + c * keyW + 2.5, padY + r * keyH + 3, keyW - 5, keyH - 6);
    }
  }

  return makeTexture(canvas, { srgb: true });
}

/**
 * 18. Warm-Oak Dorm Floor Plank Texture (512x512, seamless repeat)
 */
export function createOakFloorTexture() {
  const W = 512;
  const H = 512;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#624A37';
  ctx.fillRect(0, 0, W, H);

  const cols = 4;
  const rows = 8;
  const plankW = W / cols;
  const plankH = H / rows;
  const tones = ['#5B4534', '#644D39', '#6B523C', '#5E4735', '#6E543E'];

  // Deterministic pseudo-random helper so plank layout is crisp & consistent
  const hash = (a, b) => Math.abs(Math.sin(a * 12.9898 + b * 78.233) * 43758.5453) % 1;

  for (let c = 0; c < cols; c++) {
    const stagger = (c % 2) * (plankH * 0.5);
    for (let r = -1; r <= rows; r++) {
      const x = c * plankW;
      const y = r * plankH + stagger;
      const toneIdx = Math.floor(hash(c + 3, r + 9) * tones.length);
      ctx.fillStyle = tones[toneIdx];
      ctx.fillRect(x, y, plankW, plankH);

      // Subtle warm-oak lengthwise grain streaks
      for (let g = 0; g < 10; g++) {
        const gx = x + hash(c * 13 + g, r * 7) * plankW;
        ctx.strokeStyle = g % 2 === 0 ? 'rgba(42, 29, 19, 0.14)' : 'rgba(130, 102, 76, 0.12)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(gx, y);
        ctx.bezierCurveTo(
          gx + (hash(g, r) - 0.5) * 6,
          y + plankH * 0.35,
          gx + (hash(c, g) - 0.5) * 6,
          y + plankH * 0.7,
          gx,
          y + plankH
        );
        ctx.stroke();
      }

      // Plank seams
      ctx.strokeStyle = 'rgba(30, 21, 14, 0.52)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 0.5, y + 0.5, plankW - 1, plankH - 1);
    }
  }

  return makeTexture(canvas, { srgb: true, repeat: true });
}

/**
 * 19. Procedural Night Sky & Distant City Skyline Texture (1024x512)
 */
export function createNightWindowSkyTexture() {
  const W = 1024;
  const H = 512;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Deep midnight indigo-slate gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
  skyGrad.addColorStop(0, '#080C15');
  skyGrad.addColorStop(0.62, '#0E1522');
  skyGrad.addColorStop(1, '#121A28');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, W, H);

  // Soft pale moon halo & disc in upper-left sky
  const moonX = 190;
  const moonY = 112;
  const halo = ctx.createRadialGradient(moonX, moonY, 12, moonX, moonY, 130);
  halo.addColorStop(0, 'rgba(220, 232, 248, 0.30)');
  halo.addColorStop(0.45, 'rgba(170, 195, 228, 0.10)');
  halo.addColorStop(1, 'rgba(18, 26, 40, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = '#E4ECF6';
  ctx.beginPath();
  ctx.arc(moonX, moonY, 18, 0, Math.PI * 2);
  ctx.fill();

  // Scattered faint pinpoint stars in upper 62% of sky
  const rand = (i, k) => Math.abs(Math.sin(i * 41.7 + k * 93.1) * 19283.7) % 1;
  for (let i = 0; i < 85; i++) {
    const sx = rand(i, 1) * W;
    const sy = rand(i, 2) * (H * 0.62);
    const r = 0.7 + rand(i, 3) * 1.1;
    const alpha = 0.22 + rand(i, 4) * 0.55;
    ctx.fillStyle = `rgba(222, 232, 246, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant layered skyline silhouettes (bottom 30%)
  const drawLayer = (count, minH, maxH, color, winChance) => {
    let bx = 0;
    for (let i = 0; i < count && bx < W; i++) {
      const bw = 38 + Math.floor(rand(i + 7, count) * 54);
      const bh = minH + Math.floor(rand(i + 19, count * 2) * (maxH - minH));
      const by = H - bh;

      ctx.fillStyle = color;
      ctx.fillRect(bx, by, bw + 2, bh);

      // Tiny calm warm-amber & muted warm-white apartment/office window specks
      for (let wy = by + 12; wy < H - 14; wy += 14) {
        for (let wx = bx + 8; wx < bx + bw - 8; wx += 11) {
          if (rand(wx, wy) < winChance) {
            ctx.fillStyle = rand(wy, wx) < 0.62 ? '#F5C982' : '#DCE3EC';
            ctx.fillRect(wx, wy, 4, 6);
          }
        }
      }

      bx += bw - 4;
    }
  };

  drawLayer(26, 95, 165, '#090D14', 0.24);
  drawLayer(22, 62, 132, '#0D121B', 0.32);

  return makeTexture(canvas, { srgb: true });
}

/**
 * 20. Minimalist Geometric / Schematic Wall Art Print (256x320)
 */
export function createMinimalArtTexture(variant = 0) {
  const W = 256;
  const H = 320;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Warm off-white gallery mat
  ctx.fillStyle = '#EAE4D7';
  ctx.fillRect(0, 0, W, H);

  // Inner artwork paper inset
  ctx.fillStyle = '#DFD7C7';
  ctx.fillRect(26, 30, W - 52, H - 60);

  if (variant === 0) {
    // Minimal architectural arc & PCB trace geometry
    ctx.strokeStyle = '#26292C';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(W / 2, 148, 56, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#A8793E';
    ctx.beginPath();
    ctx.arc(W / 2, 148, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#425947';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(46, 228);
    ctx.lineTo(106, 228);
    ctx.lineTo(128, 206);
    ctx.lineTo(210, 206);
    ctx.stroke();

    ctx.fillStyle = '#26292C';
    ctx.beginPath();
    ctx.arc(106, 228, 5, 0, Math.PI * 2);
    ctx.arc(210, 206, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Minimal Bauhaus wave & terracotta monolith print
    ctx.fillStyle = '#8F4A3B';
    ctx.fillRect(62, 74, 72, 134);

    ctx.fillStyle = '#272A2E';
    ctx.beginPath();
    ctx.arc(154, 152, 42, Math.PI, 0);
    ctx.fill();

    ctx.strokeStyle = '#3B5946';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 44; x <= 212; x += 4) {
      const y = 236 + Math.sin((x - 44) * 0.08) * 14;
      if (x === 44) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  return makeTexture(canvas, { srgb: true });
}
