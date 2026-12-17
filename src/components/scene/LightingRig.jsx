import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TABLE_W, TABLE_D } from '../../data/workbenchLayout';
import {
  updateWorkbenchPointer,
  tickPointerHistory,
} from '../../hooks/useWorkbenchPointer';

/**
 * Cozy Dim Dorm + Workbench Lighting Rig:
 * - Warm tungsten Articulated Desk Lamp key spotlight (sole shadow caster) over central perfboard
 * - 3 lightweight non-shadow dorm room bounce/moonlight sources (bedside, sconce, window rim)
 * - Invisible tabletop raycast plane keeps Bot & -5s Arm pointer tracking alive
 */
export default function LightingRig() {
  const lampLightRef = useRef();
  const moonLightRef = useRef();
  const lampTargetObj = useMemo(() => new THREE.Object3D(), []);
  const moonTargetObj = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    lampTargetObj.position.set(0, 0.15, 0.1);
    lampTargetObj.updateMatrixWorld();
    if (lampLightRef.current) {
      lampLightRef.current.target = lampTargetObj;
    }

    moonTargetObj.position.set(0, 0.5, 4.0);
    moonTargetObj.updateMatrixWorld();
    if (moonLightRef.current) {
      moonLightRef.current.target = moonTargetObj;
    }
  }, [lampTargetObj, moonTargetObj]);

  useFrame(() => {
    tickPointerHistory(performance.now());
  });

  return (
    <group>
      {/* Interior Night Dorm Backdrop & Outward Fog */}
      <color attach="background" args={['#0D1016']} />
      <fog attach="fog" args={['#14161A', 28, 60]} />

      {/* Soft Dim Dorm Hemisphere & Ambient Fill */}
      <hemisphereLight args={['#3B465A', '#221C16', 0.34]} />
      <ambientLight intensity={0.14} />

      {/* Explicit Spotlight Targets */}
      <primitive object={lampTargetObj} />
      <primitive object={moonTargetObj} />

      {/* Articulated Desk Lamp Warm Tungsten Center Key Light (only shadow caster) */}
      <spotLight
        ref={lampLightRef}
        position={[3.64, 1.96, -3.34]}
        color="#FFD290"
        intensity={24.0}
        angle={0.72}
        penumbra={0.75}
        distance={16}
        decay={1.15}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={0.5}
        shadow-camera-far={20}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />

      {/* 1. Cozy Bedside Lamp Bounce (non-shadow) */}
      <pointLight
        position={[-17.4, -1.6, -4.1]}
        color="#FFCF94"
        intensity={18}
        distance={24}
        decay={1.25}
        castShadow={false}
      />

      {/* 2. Right Wall Sconce Subtle Fill (non-shadow) */}
      <pointLight
        position={[16.8, 6.2, 5.2]}
        color="#FFD6A4"
        intensity={14}
        distance={22}
        decay={1.3}
        castShadow={false}
      />

      {/* 3. Soft Cool Moonlight Rim through Night Window (non-shadow) */}
      <spotLight
        ref={moonLightRef}
        position={[0, 10.5, -7.2]}
        color="#8FB0D8"
        intensity={12}
        angle={1.15}
        penumbra={0.9}
        distance={24}
        decay={1.2}
        castShadow={false}
      />

      {/* Invisible Tabletop Raycast Plane (18 x 10.5 at y = 0.002) keeping Bot & -5s Arm tracking alive */}
      <mesh
        position={[0, 0.002, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        onPointerMove={(e) => {
          updateWorkbenchPointer(e.point.x, e.point.z);
        }}
      >
        <planeGeometry args={[TABLE_W, TABLE_D]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}
