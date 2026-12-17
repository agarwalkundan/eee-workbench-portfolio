import {
  TABLE_W,
  TABLE_D,
  ESD_W,
  ESD_D,
  WORKBENCH_LAYOUT,
} from '../data/workbenchLayout';

/**
 * Shared 3D Spatial Layout, Perfboard Geometry & Camera Presets
 * ----------------------------------------------------------------
 * Desk layout coordinates come directly from src/data/workbenchLayout.js.
 */

export const DESK_W = TABLE_W;
export const DESK_D = TABLE_D;
export { ESD_W, ESD_D };
export const DESK_LAYOUT = WORKBENCH_LAYOUT;

export const BOARD_W = 6.8;
export const BOARD_D = 4.2;
export const BOARD_H = 0.16;
export const BOARD_HALF_H = BOARD_H / 2;
export const BOARD_Y = 0.45;
export const BOARD_SCALE = 0.74;

export const COLS = 20;
export const ROWS = 10; // A..J
export const COL_PITCH = 0.28;
export const ROW_PITCH = 0.31;

export const GRID_ORIGIN_X = -((COLS - 1) * COL_PITCH) / 2; // -2.66
export const GRID_ORIGIN_Z = -((ROWS - 1) * ROW_PITCH) / 2; // -1.395

export const ROW_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

export function padXZ(col, row) {
  const rowIndex = typeof row === 'string' ? ROW_LABELS.indexOf(row.toUpperCase()) : row;
  const x = GRID_ORIGIN_X + (col - 1) * COL_PITCH;
  const z = GRID_ORIGIN_Z + rowIndex * ROW_PITCH;
  return [x, z];
}

export const STANDOFF_POSITIONS = [
  [-3.1, -1.82],
  [3.1, -1.82],
  [-3.1, 1.82],
  [3.1, 1.82],
];

export const COMPONENT_ANCHORS = {
  vin: {
    center: [-2.12, 0, -0.92],
    batteryCenter: [-2.30, 0, -0.88],
    switchCenter: [-1.42, 0, -0.98],
    hudOffset: [0, 0.72, 0],
    silkBox: { x: -2.92, z: -1.52, w: 1.88, d: 1.24, label: 'V_in // PWR', labelPos: 'bottom-left' },
  },
  u1: {
    center: [0.0, 0, -0.02],
    hudOffset: [0, 0.56, 0],
    silkBox: { x: -0.74, z: -0.74, w: 1.48, d: 1.48, label: 'U1 // STM32F4', labelPos: 'top-left' },
  },
  disp1: {
    center: [1.80, 0, -1.00],
    hudOffset: [0, 0.62, 0],
    silkBox: { x: 0.66, z: -1.62, w: 2.26, d: 1.24, label: 'DISP1 // 16x2 LCD', labelPos: 'bottom-right' },
  },
  skills: {
    center: [-1.90, 0, 1.02],
    resistorCenter: [-2.22, 0, 0.98],
    potCenter: [-1.18, 0, 1.06],
    hudOffset: [0, 0.66, 0],
    silkBox: { x: -2.88, z: 0.36, w: 2.12, d: 1.38, label: 'R1-R4 // POT1', labelPos: 'top-left' },
  },
  sw1: {
    center: [1.54, 0, 0.14],
    hudOffset: [0, 0.72, 0],
    silkBox: { x: 1.08, z: -0.34, w: 0.94, d: 0.92, label: 'SW1 // RELAY', labelPos: 'top-left' },
  },
  c1c2: {
    center: [0.0, 0, 1.22],
    hudOffset: [0, 0.78, 0],
    silkBox: { x: -0.62, z: 0.84, w: 1.24, d: 0.84, label: 'C1-C2 // FILTER', labelPos: 'top-right' },
  },
  leds: {
    center: [1.44, 0, 1.12],
    hudOffset: [0, 0.56, 0],
    silkBox: { x: 0.88, z: 0.66, w: 1.16, d: 1.02, label: 'LED1-LED3', labelPos: 'bottom-left' },
  },
  j1: {
    center: [2.68, 0, 0.74],
    hudOffset: [0, 0.62, 0],
    silkBox: { x: 2.30, z: -0.04, w: 0.76, d: 1.54, label: 'J1 // IO', labelPos: 'top-left' },
  },
};

export const JUMPER_WIRES = [
  { id: 'w-vin-u1-vcc', owners: ['vin', 'u1'], start: [-1.42, -0.70], end: [-0.54, -0.26], arch: 0.34, sway: [-0.08, 0.06], color: '#B8523A', radius: 0.022 },
  { id: 'w-vin-u1-gnd', owners: ['vin', 'u1'], start: [-1.62, -0.50], end: [-0.54, 0.14], arch: 0.26, sway: [-0.14, 0.14], color: '#2B2E33', radius: 0.022 },
  { id: 'w-u1-disp-rs', owners: ['u1', 'disp1'], start: [0.24, -0.56], end: [1.06, -0.50], arch: 0.32, sway: [0.02, -0.10], color: '#C9963B', radius: 0.02 },
  { id: 'w-u1-disp-en', owners: ['u1', 'disp1'], start: [0.46, -0.44], end: [1.44, -0.50], arch: 0.38, sway: [0.08, -0.05], color: '#5F6F42', radius: 0.02 },
  { id: 'w-u1-pot-adc', owners: ['u1', 'skills'], start: [-0.36, 0.50], end: [-1.18, 0.80], arch: 0.30, sway: [-0.12, 0.06], color: '#C9963B', radius: 0.021 },
  { id: 'w-vin-skills-ref', owners: ['vin', 'skills'], start: [-2.42, -0.34], end: [-2.64, 0.58], arch: 0.28, sway: [-0.16, 0.0], color: '#B8523A', radius: 0.02 },
  { id: 'w-u1-sw1-ctrl', owners: ['u1', 'sw1'], start: [0.54, 0.06], end: [1.22, 0.14], arch: 0.26, sway: [0.0, 0.08], color: '#5F6F42', radius: 0.021 },
  { id: 'w-u1-c1-vcc', owners: ['u1', 'c1c2'], start: [-0.18, 0.54], end: [-0.26, 0.96], arch: 0.22, sway: [-0.06, 0.0], color: '#B8523A', radius: 0.02 },
  { id: 'w-c2-gnd', owners: ['c1c2', 'leds'], start: [0.34, 1.46], end: [0.98, 1.38], arch: 0.22, sway: [0.0, 0.10], color: '#2B2E33', radius: 0.02 },
  { id: 'w-u1-led-gpio', owners: ['u1', 'leds'], start: [0.38, 0.52], end: [1.18, 0.80], arch: 0.31, sway: [0.10, -0.06], color: '#B8523A', radius: 0.02 },
  { id: 'w-sw1-j1-io', owners: ['sw1', 'j1'], start: [1.86, 0.22], end: [2.56, 0.38], arch: 0.28, sway: [0.05, 0.08], color: '#C9963B', radius: 0.02 },
  { id: 'w-u1-j1-uart', owners: ['u1', 'j1'], start: [0.54, 0.32], end: [2.56, 0.98], arch: 0.44, sway: [0.16, 0.20], color: '#5F6F42', radius: 0.021 },
];

export const COPPER_TRACES = [
  { points: [[-1.80, -1.04], [-1.42, -1.04], [-1.42, -0.70], [-0.86, -0.70], [-0.54, -0.38]], width: 0.042 },
  { points: [[-1.94, -0.44], [-1.94, 0.22], [-0.82, 0.22], [-0.46, 0.96], [-0.26, 0.96]], width: 0.045 },
  { points: [[0.14, -0.56], [0.14, -0.96], [0.86, -0.96], [1.14, -0.68]], width: 0.026 },
  { points: [[0.28, -0.56], [0.28, -0.84], [0.94, -0.84], [1.26, -0.52]], width: 0.026 },
  { points: [[0.08, 0.54], [0.08, 0.96], [0.26, 1.14]], width: 0.036 },
  { points: [[1.12, 1.38], [1.76, 1.38], [2.16, 1.38], [2.56, 1.14]], width: 0.034 },
  { points: [[1.86, 0.04], [2.24, 0.04], [2.56, 0.36]], width: 0.032 },
  { points: [[-1.78, 0.62], [-1.46, 0.62], [-1.24, 0.84], [-1.24, 1.06]], width: 0.03 },
];

const s = BOARD_SCALE;
export const CAMERA_PRESETS = {
  overview: {
    desktop: { pos: [0.0, 10.2, 13.6], target: [0.0, 0.85, -0.30] },
    mobile: { pos: [0.0, 12.8, 13.8], target: [0.0, 0.45, 0.0] },
  },
  // --- 8 Perfboard Components ---
  vin: {
    desktop: { pos: [-0.82, 2.28, 1.05], target: [-0.88, BOARD_Y, -0.68] },
    mobile: { pos: [-1.56 * s, 2.65, 1.35], target: [-1.56 * s, BOARD_Y - 0.15, -0.25] },
  },
  u1: {
    desktop: { pos: [0.70, 2.15, 1.48], target: [0.68, BOARD_Y, 0.0] },
    mobile: { pos: [0.0, 2.55, 1.85], target: [0.0, BOARD_Y - 0.15, 0.30] },
  },
  disp1: {
    desktop: { pos: [2.05, 2.22, 0.92], target: [2.00, BOARD_Y, -0.72] },
    mobile: { pos: [1.32, 2.60, 1.20], target: [1.32, BOARD_Y - 0.15, -0.35] },
  },
  skills: {
    desktop: { pos: [-0.68, 2.25, 2.35], target: [-0.70, BOARD_Y, 0.76] },
    mobile: { pos: [-1.40, 2.65, 2.75], target: [-1.40, BOARD_Y - 0.15, 1.15] },
  },
  sw1: {
    desktop: { pos: [1.82, 2.08, 1.62], target: [1.78, BOARD_Y, 0.10] },
    mobile: { pos: [1.14, 2.45, 1.95], target: [1.14, BOARD_Y - 0.15, 0.45] },
  },
  c1c2: {
    desktop: { pos: [0.70, 2.18, 2.48], target: [0.68, BOARD_Y + 0.06, 0.90] },
    mobile: { pos: [0.0, 2.58, 2.85], target: [0.0, BOARD_Y - 0.10, 1.30] },
  },
  leds: {
    desktop: { pos: [1.75, 2.08, 2.28], target: [1.70, BOARD_Y, 0.82] },
    mobile: { pos: [1.06, 2.45, 2.65], target: [1.06, BOARD_Y - 0.15, 1.20] },
  },
  j1: {
    desktop: { pos: [2.68, 2.15, 2.05], target: [2.64, BOARD_Y, 0.55] },
    mobile: { pos: [1.98, 2.55, 2.45], target: [1.98, BOARD_Y - 0.15, 0.95] },
  },

  // --- 7 Grounded Workbench Items (Rebalanced & Enlarged Laptop / Arm Framing) ---
  softwareStartup: {
    desktop: { pos: [-2.85, 3.45, 4.45], target: [-5.15, 0.85, -0.75] },
    mobile: { pos: [-4.65, 3.85, 4.95], target: [-6.65, 0.72, -0.15] },
  },
  hardwareStartup: {
    desktop: { pos: [7.65, 5.25, 5.85], target: [8.95, 2.20, -3.55] },
    mobile: { pos: [5.40, 5.25, 4.95], target: [6.85, 2.05, -3.35] },
  },
  clubs: {
    desktop: { pos: [-5.75, 3.15, 6.55], target: [-6.35, 0.08, 3.75] },
    mobile: { pos: [-7.35, 3.65, 6.85], target: [-7.35, 0.02, 4.15] },
  },
  social: {
    desktop: { pos: [8.15, 2.35, 6.85], target: [7.90, 0.15, 4.58] },
    mobile: { pos: [7.15, 2.85, 7.25], target: [7.15, 0.08, 5.05] },
  },
  sports: {
    desktop: { pos: [8.65, 2.35, 6.05], target: [8.35, 0.38, 3.60] },
    mobile: { pos: [7.60, 2.80, 6.30], target: [7.60, 0.25, 4.00] },
  },
  toolkit: {
    desktop: { pos: [6.75, 2.95, 6.10], target: [6.35, 0.22, 3.30] },
    mobile: { pos: [5.50, 3.50, 6.40], target: [5.50, 0.15, 3.80] },
  },
};
