import * as THREE from 'three';

/**
 * Shared procedural geometries and hardware-accurate PBR materials
 */

function createSolderConeGeometry() {
  const pts = [
    new THREE.Vector2(0.001, 0.052),
    new THREE.Vector2(0.015, 0.044),
    new THREE.Vector2(0.024, 0.026),
    new THREE.Vector2(0.036, 0.010),
    new THREE.Vector2(0.048, 0.0),
    new THREE.Vector2(0.0, 0.0),
  ];
  return new THREE.LatheGeometry(pts, 14);
}

function createResistorBodyGeometry() {
  const pts = [
    new THREE.Vector2(0.0, -0.17),
    new THREE.Vector2(0.044, -0.165),
    new THREE.Vector2(0.052, -0.135),
    new THREE.Vector2(0.046, -0.095),
    new THREE.Vector2(0.043, 0.0),
    new THREE.Vector2(0.046, 0.095),
    new THREE.Vector2(0.052, 0.135),
    new THREE.Vector2(0.044, 0.165),
    new THREE.Vector2(0.0, 0.17),
  ];
  const geo = new THREE.LatheGeometry(pts, 16);
  geo.rotateZ(Math.PI / 2);
  return geo;
}

function createLedDomeGeometry() {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.088, 0.0),
    new THREE.Vector2(0.088, 0.032),
    new THREE.Vector2(0.074, 0.035),
    new THREE.Vector2(0.074, 0.135),
    new THREE.Vector2(0.068, 0.165),
    new THREE.Vector2(0.052, 0.192),
    new THREE.Vector2(0.028, 0.208),
    new THREE.Vector2(0.0, 0.213),
  ];
  return new THREE.LatheGeometry(pts, 18);
}

export const SHARED_GEO = {
  solderCone: createSolderConeGeometry(),
  resistorBody: createResistorBodyGeometry(),
  ledDome: createLedDomeGeometry(),
  leadPin: new THREE.CylinderGeometry(0.011, 0.011, 1, 8),
  goldPin: new THREE.BoxGeometry(0.026, 0.22, 0.026),
};

export const SHARED_MAT = {
  solder: new THREE.MeshStandardMaterial({
    color: '#C0C6CE',
    metalness: 0.9,
    roughness: 0.2,
  }),
  tinnedLead: new THREE.MeshStandardMaterial({
    color: '#B8C0C8',
    metalness: 0.86,
    roughness: 0.25,
  }),
  copperTrace: new THREE.MeshStandardMaterial({
    color: '#C27D48',
    metalness: 0.82,
    roughness: 0.3,
  }),
  brass: new THREE.MeshStandardMaterial({
    color: '#CFA34E',
    metalness: 0.88,
    roughness: 0.26,
  }),
  goldPin: new THREE.MeshStandardMaterial({
    color: '#D4A359',
    metalness: 0.9,
    roughness: 0.22,
  }),
  aluminum: new THREE.MeshStandardMaterial({
    color: '#C6CDD4',
    metalness: 0.85,
    roughness: 0.25,
  }),
  brushedSteel: new THREE.MeshStandardMaterial({
    color: '#B9C1C9',
    metalness: 0.88,
    roughness: 0.24,
  }),
  darkPlastic: new THREE.MeshStandardMaterial({
    color: '#1E2023',
    metalness: 0.06,
    roughness: 0.72,
  }),
  matteRubber: new THREE.MeshStandardMaterial({
    color: '#25282B',
    metalness: 0.03,
    roughness: 0.78,
  }),
  ceramicTan: new THREE.MeshStandardMaterial({
    color: '#DFC59B',
    metalness: 0.04,
    roughness: 0.65,
  }),
};
