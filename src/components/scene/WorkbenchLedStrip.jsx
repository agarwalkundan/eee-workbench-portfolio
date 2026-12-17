import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

const PERIMETER_LIGHTS = [
  {
    // East Edge Light: illuminates Bench Drone, Towering Robotic Arm, Organizer, Mug
    pos: [8.8, 3.6, 0.2],
    target: [5.0, 0.35, 0.0],
    color: '#FFE9C8',
    intensity: 8.6,
    angle: 1.24,
    penumbra: 0.88,
    distance: 16.5,
  },
  {
    // West Edge Light: illuminates Laptop, Oscilloscope, Multimeter, Notebook
    pos: [-8.8, 3.6, 0.2],
    target: [-5.0, 0.35, 0.0],
    color: '#FFE9C8',
    intensity: 8.6,
    angle: 1.24,
    penumbra: 0.88,
    distance: 16.5,
  },
  {
    // North/Back Edge Light: illuminates Oscilloscope, PSU, Soldering Station, Fume Extractor, Arm Rear
    pos: [0, 4.1, -5.4],
    target: [0, 0.25, 0.0],
    color: '#FFE9C8',
    intensity: 10.8,
    angle: 1.34,
    penumbra: 0.9,
    distance: 18.5,
  },
  {
    // South/Front Edge Light: illuminates front faces of Drone, Arm, Oscilloscope, DMM, Breadboard, Mug
    pos: [0, 3.3, 5.5],
    target: [0, 0.4, -0.4],
    color: '#FFEAD0',
    intensity: 10.2,
    angle: 1.34,
    penumbra: 0.9,
    distance: 18.5,
  },
];

/**
 * Dual-Glow 4-Edge Perimeter Workbench LED Strip + 4 Inward Fill Lights (Always ON)
 * - Flush matte-charcoal aluminum trim rail around 18 x 10.5 edges (North/South z=±5.25, East/West x=±9.0)
 * - 45° inward-beveled warm-white (~3500K) diffuser washing onto tabletop
 * - Vertical outer rim warm-white diffuser outlining the dark desk silhouette
 * - 4 explicit-target castShadow={false} fill lights so edges read crisply at 60fps
 */
export default function WorkbenchLedStrip() {
  const lightRefs = useRef([]);
  const targetObjs = useMemo(
    () => PERIMETER_LIGHTS.map(() => new THREE.Object3D()),
    []
  );

  useEffect(() => {
    PERIMETER_LIGHTS.forEach((cfg, idx) => {
      const target = targetObjs[idx];
      const light = lightRefs.current[idx];
      target.position.set(...cfg.target);
      target.updateMatrixWorld();
      if (light) {
        light.target = target;
      }
    });
  }, [targetObjs]);

  return (
    <group>
      {/* 1. Flush Matte-Charcoal Aluminum Trim Channels (#1D1F21, y = 0.03) */}
      {/* North & South rails */}
      <mesh position={[0, 0.03, -5.25]} receiveShadow>
        <boxGeometry args={[18.12, 0.06, 0.10]} />
        <meshStandardMaterial color="#1D1F21" metalness={0.6} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.03, 5.25]} receiveShadow>
        <boxGeometry args={[18.12, 0.06, 0.10]} />
        <meshStandardMaterial color="#1D1F21" metalness={0.6} roughness={0.45} />
      </mesh>
      {/* West & East rails */}
      <mesh position={[-9.0, 0.03, 0]} receiveShadow>
        <boxGeometry args={[0.10, 0.06, 10.42]} />
        <meshStandardMaterial color="#1D1F21" metalness={0.6} roughness={0.45} />
      </mesh>
      <mesh position={[9.0, 0.03, 0]} receiveShadow>
        <boxGeometry args={[0.10, 0.06, 10.42]} />
        <meshStandardMaterial color="#1D1F21" metalness={0.6} roughness={0.45} />
      </mesh>

      {/* Subtle corner joiner plates */}
      {[
        [-9.01, -5.26],
        [9.01, -5.26],
        [-9.01, 5.26],
        [9.01, 5.26],
      ].map(([cx, cz], idx) => (
        <mesh key={idx} position={[cx, 0.032, cz]}>
          <boxGeometry args={[0.13, 0.064, 0.13]} />
          <meshStandardMaterial color="#272A2E" metalness={0.68} roughness={0.38} />
        </mesh>
      ))}

      {/* 2. Inward-Facing 45° Bevel Recessed Diffuser Strips (~3500K Warm Tabletop Wash) */}
      <mesh position={[0, 0.025, -5.192]} rotation={[Math.PI / 4, 0, 0]}>
        <boxGeometry args={[17.88, 0.04, 0.022]} />
        <meshStandardMaterial
          color="#FFF5E4"
          emissive="#FFE4B8"
          emissiveIntensity={1.95}
          toneMapped={false}
          roughness={0.25}
        />
      </mesh>
      <mesh position={[0, 0.025, 5.192]} rotation={[-Math.PI / 4, 0, 0]}>
        <boxGeometry args={[17.88, 0.04, 0.022]} />
        <meshStandardMaterial
          color="#FFF5E4"
          emissive="#FFE4B8"
          emissiveIntensity={1.95}
          toneMapped={false}
          roughness={0.25}
        />
      </mesh>
      <mesh position={[-8.942, 0.025, 0]} rotation={[0, 0, -Math.PI / 4]}>
        <boxGeometry args={[0.022, 0.04, 10.38]} />
        <meshStandardMaterial
          color="#FFF5E4"
          emissive="#FFE4B8"
          emissiveIntensity={1.95}
          toneMapped={false}
          roughness={0.25}
        />
      </mesh>
      <mesh position={[8.942, 0.025, 0]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[0.022, 0.04, 10.38]} />
        <meshStandardMaterial
          color="#FFF5E4"
          emissive="#FFE4B8"
          emissiveIntensity={1.95}
          toneMapped={false}
          roughness={0.25}
        />
      </mesh>

      {/* 3. Outward-Facing Outer Rim Strips (y = -0.06, Dark-Room Table Silhouette) */}
      <mesh position={[0, -0.06, -5.265]}>
        <boxGeometry args={[18.14, 0.05, 0.032]} />
        <meshStandardMaterial
          color="#FFF2DC"
          emissive="#FFDCA4"
          emissiveIntensity={1.65}
          toneMapped={false}
          roughness={0.28}
        />
      </mesh>
      <mesh position={[0, -0.06, 5.265]}>
        <boxGeometry args={[18.14, 0.05, 0.032]} />
        <meshStandardMaterial
          color="#FFF2DC"
          emissive="#FFDCA4"
          emissiveIntensity={1.65}
          toneMapped={false}
          roughness={0.28}
        />
      </mesh>
      <mesh position={[-9.015, -0.06, 0]}>
        <boxGeometry args={[0.032, 0.05, 10.56]} />
        <meshStandardMaterial
          color="#FFF2DC"
          emissive="#FFDCA4"
          emissiveIntensity={1.65}
          toneMapped={false}
          roughness={0.28}
        />
      </mesh>
      <mesh position={[9.015, -0.06, 0]}>
        <boxGeometry args={[0.032, 0.05, 10.56]} />
        <meshStandardMaterial
          color="#FFF2DC"
          emissive="#FFDCA4"
          emissiveIntensity={1.65}
          toneMapped={false}
          roughness={0.28}
        />
      </mesh>

      {/* 4. Wide Inward-Aimed Perimeter Fill SpotLights (explicit <object3D> targets, castShadow=false) */}
      {PERIMETER_LIGHTS.map((cfg, idx) => (
        <group key={idx}>
          <primitive object={targetObjs[idx]} />
          <spotLight
            ref={(el) => (lightRefs.current[idx] = el)}
            position={cfg.pos}
            color={cfg.color}
            intensity={cfg.intensity}
            angle={cfg.angle}
            penumbra={cfg.penumbra}
            distance={cfg.distance}
            decay={0.8}
            castShadow={false}
          />
        </group>
      ))}
    </group>
  );
}
