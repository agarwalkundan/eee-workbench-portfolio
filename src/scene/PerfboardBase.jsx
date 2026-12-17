import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  BOARD_W,
  BOARD_D,
  BOARD_H,
  BOARD_HALF_H,
  STANDOFF_POSITIONS,
  JUMPER_WIRES,
  COPPER_TRACES,
  COMPONENT_ANCHORS,
} from './boardLayout';
import { createPerfboardTextures } from './textures';
import { SHARED_GEO, SHARED_MAT } from './sharedGeometries';

/**
 * Rounded fiberglass slab geometry with beveled edges
 */
function createBeveledBoardGeometry() {
  const w = BOARD_W - 0.04;
  const d = BOARD_D - 0.04;
  const r = 0.14;
  const shape = new THREE.Shape();

  shape.moveTo(-w / 2 + r, -d / 2);
  shape.lineTo(w / 2 - r, -d / 2);
  shape.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r);
  shape.lineTo(w / 2, d / 2 - r);
  shape.quadraticCurveTo(w / 2, d / 2, w / 2 - r, d / 2);
  shape.lineTo(-w / 2 + r, d / 2);
  shape.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r);
  shape.lineTo(-w / 2, -d / 2 + r);
  shape.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r, -d / 2);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: BOARD_H - 0.04,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 3,
    curveSegments: 8,
  });
  geo.rotateX(Math.PI / 2);
  // Center vertically so top bevel sits at +BOARD_HALF_H and bottom at -BOARD_HALF_H
  geo.translate(0, (BOARD_H - 0.04) / 2, 0);
  return geo;
}

/**
 * Flat raised 3D copper bus trace segment between two [x, z] waypoints
 */
function CopperTracePath({ points, width }) {
  const segments = useMemo(() => {
    const segs = [];
    for (let i = 0; i < points.length - 1; i++) {
      const [x1, z1] = points[i];
      const [x2, z2] = points[i + 1];
      const dx = x2 - x1;
      const dz = z2 - z1;
      const len = Math.hypot(dx, dz);
      const angle = Math.atan2(dx, dz);
      segs.push({
        cx: (x1 + x2) / 2,
        cz: (z1 + z2) / 2,
        len: len + width * 0.65,
        angle,
      });
    }
    return segs;
  }, [points, width]);

  return (
    <group position={[0, BOARD_HALF_H + 0.005, 0]}>
      {segments.map((s, idx) => (
        <mesh
          key={idx}
          position={[s.cx, 0, s.cz]}
          rotation={[0, s.angle, 0]}
          material={SHARED_MAT.copperTrace}
          receiveShadow
        >
          <boxGeometry args={[width, 0.008, s.len]} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Individual 3D arched insulated jumper wire + stripped tips + solder cones + animated signal pulse
 */
function ArchedJumperWire({ wire, isActive, boardPowered, pulseSpeed = 0.55, pulseIntensity = 0.9 }) {
  const pulseRef = useRef();
  const pulseRef2 = useRef();

  const { curve, tubeGeo, startTipPos, endTipPos } = useMemo(() => {
    const [sx, sz] = wire.start;
    const [ex, ez] = wire.end;
    const [swX, swZ] = wire.sway || [0, 0];
    const y0 = BOARD_HALF_H + 0.015;
    const yTip = BOARD_HALF_H + 0.055;

    const midX = (sx + ex) / 2 + swX;
    const midZ = (sz + ez) / 2 + swZ;
    const dx = ex - sx;
    const dz = ez - sz;

    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx, yTip, sz),
      new THREE.Vector3(sx + dx * 0.14 + swX * 0.35, y0 + wire.arch * 0.72, sz + dz * 0.14 + swZ * 0.35),
      new THREE.Vector3(midX, y0 + wire.arch, midZ),
      new THREE.Vector3(ex - dx * 0.14 + swX * 0.35, y0 + wire.arch * 0.72, ez - dz * 0.14 + swZ * 0.35),
      new THREE.Vector3(ex, yTip, ez),
    ]);

    const tGeo = new THREE.TubeGeometry(c, 32, wire.radius || 0.02, 10, false);

    return {
      curve: c,
      tubeGeo: tGeo,
      startTipPos: [sx, BOARD_HALF_H, sz],
      endTipPos: [ex, BOARD_HALF_H, ez],
    };
  }, [wire]);

  useFrame(({ clock }) => {
    if (!isActive || !boardPowered || pulseSpeed <= 0) return;
    const t = clock.getElapsedTime();
    if (pulseRef.current) {
      const u1 = (t * pulseSpeed) % 1;
      curve.getPointAt(u1, pulseRef.current.position);
    }
    if (pulseRef2.current) {
      const u2 = (t * pulseSpeed + 0.5) % 1;
      curve.getPointAt(u2, pulseRef2.current.position);
    }
  });

  return (
    <group>
      {/* Matte insulated sleeve */}
      <mesh geometry={tubeGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color={wire.color}
          roughness={0.62}
          metalness={0.04}
        />
      </mesh>

      {/* Stripped metallic wire pins plunging into pads */}
      <mesh position={[startTipPos[0], BOARD_HALF_H + 0.032, startTipPos[2]]} material={SHARED_MAT.tinnedLead}>
        <cylinderGeometry args={[0.011, 0.011, 0.065, 8]} />
      </mesh>
      <mesh position={[endTipPos[0], BOARD_HALF_H + 0.032, endTipPos[2]]} material={SHARED_MAT.tinnedLead}>
        <cylinderGeometry args={[0.011, 0.011, 0.065, 8]} />
      </mesh>

      {/* Shiny metallic solder cones at both ends */}
      <mesh
        geometry={SHARED_GEO.solderCone}
        material={SHARED_MAT.solder}
        position={[startTipPos[0], BOARD_HALF_H + 0.002, startTipPos[2]]}
      />
      <mesh
        geometry={SHARED_GEO.solderCone}
        material={SHARED_MAT.solder}
        position={[endTipPos[0], BOARD_HALF_H + 0.002, endTipPos[2]]}
      />

      {/* Subtle warm-gold signal pulse gliding along wire when component is selected */}
      {isActive && boardPowered && pulseSpeed > 0 && (
        <>
          <mesh ref={pulseRef}>
            <sphereGeometry args={[0.034, 12, 12]} />
            <meshStandardMaterial
              color="#F2C86B"
              emissive="#D99B38"
              emissiveIntensity={pulseIntensity}
              roughness={0.25}
              metalness={0.4}
            />
          </mesh>
          <mesh ref={pulseRef2}>
            <sphereGeometry args={[0.026, 12, 12]} />
            <meshStandardMaterial
              color="#E7B754"
              emissive="#C98829"
              emissiveIntensity={pulseIntensity * 0.72}
              roughness={0.3}
              metalness={0.4}
            />
          </mesh>
        </>
      )}
    </group>
  );
}

/**
 * Corner brass hex standoff, screw head, and nylon/brass collar
 */
function CornerStandoff({ position }) {
  const [x, z] = position;
  return (
    <group position={[x, 0, z]}>
      {/* Hex brass pillar extending beneath board */}
      <mesh position={[0, -BOARD_HALF_H - 0.16, 0]} material={SHARED_MAT.brass} castShadow>
        <cylinderGeometry args={[0.088, 0.088, 0.32, 6]} />
      </mesh>
      {/* Top brass washer */}
      <mesh position={[0, BOARD_HALF_H + 0.012, 0]} material={SHARED_MAT.brass} castShadow>
        <cylinderGeometry args={[0.095, 0.095, 0.02, 18]} />
      </mesh>
      {/* Top pan-head brass screw */}
      <mesh position={[0, BOARD_HALF_H + 0.036, 0]} material={SHARED_MAT.brass} castShadow>
        <cylinderGeometry args={[0.068, 0.072, 0.035, 16]} />
      </mesh>
      {/* Phillips cross slot */}
      <mesh position={[0, BOARD_HALF_H + 0.055, 0]}>
        <boxGeometry args={[0.072, 0.004, 0.014]} />
        <meshStandardMaterial color="#4A3A1B" roughness={0.8} />
      </mesh>
      <mesh position={[0, BOARD_HALF_H + 0.055, 0]}>
        <boxGeometry args={[0.014, 0.004, 0.072]} />
        <meshStandardMaterial color="#4A3A1B" roughness={0.8} />
      </mesh>
    </group>
  );
}

/**
 * Subtle warm silkscreen selection/hover outline ring around active component
 */
function SilkHighlightFrame({ componentId, isSelected }) {
  if (!componentId || !COMPONENT_ANCHORS[componentId]) return null;
  const { x, z, w, d } = COMPONENT_ANCHORS[componentId].silkBox;
  const cx = x + w / 2;
  const cz = z + d / 2;
  const t = isSelected ? 0.026 : 0.02;
  const color = isSelected ? '#E6B85C' : '#F3EBDD';

  return (
    <group position={[cx, BOARD_HALF_H + 0.008, cz]}>
      {/* Four crisp perimeter lines */}
      <mesh position={[0, 0, -d / 2]}>
        <boxGeometry args={[w + t, 0.006, t]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={isSelected ? 0.45 : 0.25} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, d / 2]}>
        <boxGeometry args={[w + t, 0.006, t]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={isSelected ? 0.45 : 0.25} roughness={0.4} />
      </mesh>
      <mesh position={[-w / 2, 0, 0]}>
        <boxGeometry args={[t, 0.006, d + t]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={isSelected ? 0.45 : 0.25} roughness={0.4} />
      </mesh>
      <mesh position={[w / 2, 0, 0]}>
        <boxGeometry args={[t, 0.006, d + t]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={isSelected ? 0.45 : 0.25} roughness={0.4} />
      </mesh>
    </group>
  );
}

export default function PerfboardBase({
  hoveredId,
  selectedId,
  boardPowered,
  pulseSpeed = 0.55,
  pulseIntensity = 0.9,
}) {
  const slabGeo = useMemo(() => createBeveledBoardGeometry(), []);
  const { map, roughnessMap, bumpMap } = useMemo(() => createPerfboardTextures(), []);

  return (
    <group>
      {/* Thick beveled matte green fiberglass core (#1F4E3D) */}
      <mesh geometry={slabGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color="#1F4E3D"
          roughness={0.65}
          metalness={0.05}
        />
      </mesh>

      {/* Top silkscreen, copper pads, and coordinate markings layer */}
      <mesh
        position={[0, BOARD_HALF_H + 0.002, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[BOARD_W - 0.04, BOARD_D - 0.04]} />
        <meshStandardMaterial
          map={map}
          roughnessMap={roughnessMap}
          bumpMap={bumpMap}
          bumpScale={0.006}
          roughness={0.85}
          metalness={0.18}
        />
      </mesh>

      {/* Bottom copper ground plane tint */}
      <mesh
        position={[0, -BOARD_HALF_H - 0.001, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[BOARD_W - 0.08, BOARD_D - 0.08]} />
        <meshStandardMaterial color="#173A2D" roughness={0.7} metalness={0.08} />
      </mesh>

      {/* 4 Brass corner standoffs */}
      {STANDOFF_POSITIONS.map((pos, idx) => (
        <CornerStandoff key={idx} position={pos} />
      ))}

      {/* Raised copper bus traces (#C27D48) */}
      {COPPER_TRACES.map((trace, idx) => (
        <CopperTracePath key={idx} points={trace.points} width={trace.width} />
      ))}

      {/* Arched 3D insulated jumper wires + solder cones + active signal pulses */}
      {JUMPER_WIRES.map((wire) => (
        <ArchedJumperWire
          key={wire.id}
          wire={wire}
          boardPowered={boardPowered}
          pulseSpeed={pulseSpeed}
          pulseIntensity={pulseIntensity}
          isActive={Boolean(selectedId && wire.owners.includes(selectedId))}
        />
      ))}

      {/* Subtle silkscreen highlight outline on hover/selection */}
      {hoveredId && hoveredId !== selectedId && (
        <SilkHighlightFrame componentId={hoveredId} isSelected={false} />
      )}
      {selectedId && (
        <SilkHighlightFrame componentId={selectedId} isSelected={true} />
      )}
    </group>
  );
}
