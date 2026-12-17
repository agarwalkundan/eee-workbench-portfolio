/**
 * Single Source of Truth for Grounded 18 x 10.5 Workbench Layout, AABBs & Circles
 * -----------------------------------------------------------------------------
 * Shared by every 3D desk prop AND RoamingBot smart target clamping / avoidance
 * so visual placement and navigation stay 100% synchronized.
 */

export const TABLE_W = 18.0;
export const TABLE_D = 10.5;

export const ESD_W = 5.6;
export const ESD_D = 3.8;

export const ROVER_RADIUS = 0.44;

export const ROVER_BOUNDS = {
  minX: -8.1,
  maxX: 8.1,
  minZ: -4.4,
  maxZ: 4.4,
};

export const ESD_PERIMETER_WAYPOINTS = [
  [0, 2.65],
  [0, -2.75],
  [-3.75, 0.2],
  [3.75, 0.2],
];

/**
 * Exact [x, 0, z] positions & rotY for every grounded tabletop object
 * Note: Back-row instruments sit cleanly toward rear edge leaving >= 1.7u lane behind ESD mat.
 */
export const WORKBENCH_LAYOUT = {
  laptop: { pos: [-6.8, 0, -0.3], rotY: 0.55 },
  oscilloscope: { pos: [-4.1, 0, -4.15], rotY: 0.15 },
  psu: { pos: [-1.2, 0, -4.25], rotY: 0.0 },
  solderStation: { pos: [1.55, 0, -4.25], rotY: -0.08 },
  fumeExtractor: { pos: [2.62, 0, -4.25], rotY: -0.16 },
  lamp: { pos: [4.1, 0, -4.2], rotY: -0.5 },
  roboticArm: { pos: [6.85, 0, -3.55], rotY: -0.65 },
  drone: { pos: [7.05, 0, 1.35], rotY: -0.25 },
  toolkit: { pos: [5.5, 0, 3.3], rotY: -0.35 },
  caliper: { pos: [3.15, 0, 3.9], rotY: -0.16 },
  wireStrippers: { pos: [4.35, 0, 4.35], rotY: 0.36 },
  solderSpool: { pos: [6.5, 0, 4.28], rotY: 0.0 },
  sports: { pos: [7.6, 0, 3.6], rotY: 0.0 },
  clubs: { pos: [-7.35, 0, 3.75], rotY: 0.25 },
  multimeter: { pos: [-5.15, 0, 3.85], rotY: 0.25 },
  breadboard: { pos: [-2.35, 0, 4.10], rotY: 0.05 },
  social: { pos: [7.15, 0, 4.58], rotY: 0.0 },
};

/**
 * Tight rectangular AABBs (visual footprint + 0.22 safety pad) for rectilinear gear
 * and circular footprints for Drone (1.45), Towering Arm (1.55), and round props.
 */
export const OBSTACLES = [
  // Central ESD Mat (5.6 x 3.8 -> halfW 2.8, halfD 1.9 + 0.22 safety pad)
  { id: 'esd', type: 'aabb', cx: 0, cz: 0, halfW: 3.02, halfD: 2.12 },

  // Rectilinear bench gear (visual half-extents + 0.22 safety pad)
  { id: 'laptop', type: 'aabb', cx: -6.8, cz: -0.3, halfW: 1.87, halfD: 1.57 },
  { id: 'oscilloscope', type: 'aabb', cx: -4.1, cz: -4.15, halfW: 1.37, halfD: 0.90 },
  { id: 'psu', type: 'aabb', cx: -1.2, cz: -4.25, halfW: 1.18, halfD: 0.88 },
  { id: 'solderStation', type: 'aabb', cx: 1.55, cz: -4.25, halfW: 0.88, halfD: 0.78 },
  { id: 'fumeExtractor', type: 'aabb', cx: 2.62, cz: -4.25, halfW: 0.74, halfD: 0.66 },
  { id: 'toolkit', type: 'aabb', cx: 5.5, cz: 3.3, halfW: 1.07, halfD: 1.16 },
  { id: 'caliper', type: 'aabb', cx: 3.15, cz: 3.9, halfW: 1.15, halfD: 0.55 },
  { id: 'clubs', type: 'aabb', cx: -7.35, cz: 3.75, halfW: 1.24, halfD: 0.90 },
  { id: 'multimeter', type: 'aabb', cx: -5.15, cz: 3.85, halfW: 0.72, halfD: 0.96 },
  { id: 'breadboard', type: 'aabb', cx: -2.35, cz: 4.10, halfW: 0.86, halfD: 0.62 },

  // Circular obstacles
  { id: 'lamp', type: 'circle', x: 4.1, z: -4.2, radius: 0.68 },
  { id: 'roboticArm', type: 'circle', x: 6.85, z: -3.55, radius: 1.55 },
  { id: 'drone', type: 'circle', x: 7.05, z: 1.35, radius: 1.45 },
  { id: 'wireStrippers', type: 'circle', x: 4.35, z: 4.35, radius: 0.56 },
  { id: 'solderSpool', type: 'circle', x: 6.5, z: 4.28, radius: 0.50 },
  { id: 'sports', type: 'circle', x: 7.6, z: 3.6, radius: 0.62 },
];
