import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { WORKBENCH_LAYOUT } from '../../data/workbenchLayout';
import { SHARED_MAT } from '../../scene/sharedGeometries';
import { soundEngine } from '../../utils/soundEngine';

const MOTOR_CORNERS = [
  [-0.82, -0.82],
  [0.82, -0.82],
  [0.82, 0.82],
  [-0.82, 0.82],
];

/**
 * Enlarged Bench-Test Quadcopter Drone (~1.75x scale, 2.35 x 2.35 span) -> Strictly Tactile
 * - Carbon-charcoal (#1D1F21) X-frame on 4 rubberized landing skids grounded at y = 0
 * - Stacked PDB + green FC PCB + 4 brass hex standoffs + amber armed LED + burgundy LiPo & XT60
 * - 4 ESC blocks + motor leads + 0.21-radius brushless motors w/ copper stator band & 0.95 props
 * - Spins ONLY 1 motor at delta * 48; clicking cycles active motor (0..3) with no zoom or drawer
 */
export default function BenchDrone({ selectedId }) {
  const [activeMotorIndex, setActiveMotorIndex] = useState(0);
  const [hovered, setHovered] = useState(false);

  const propRefs = useRef([]);
  const blurRefs = useRef([]);
  const motorSpeedsRef = useRef([48, 0, 0, 0]);

  const { pos, rotY } = WORKBENCH_LAYOUT.drone;

  // XT60 battery pigtail curve
  const pigtailGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.06, 0.44, 0.41),
      new THREE.Vector3(0.24, 0.40, 0.56),
      new THREE.Vector3(0.32, 0.30, 0.46),
      new THREE.Vector3(0.22, 0.22, 0.28),
    ]);
    return new THREE.TubeGeometry(curve, 14, 0.018, 8, false);
  }, []);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    for (let i = 0; i < 4; i++) {
      const targetSpeed = i === activeMotorIndex ? 48 : 0;
      motorSpeedsRef.current[i] = THREE.MathUtils.lerp(
        motorSpeedsRef.current[i],
        targetSpeed,
        1 - Math.exp(-7 * delta)
      );

      const speed = motorSpeedsRef.current[i];
      if (propRefs.current[i] && speed > 0.05) {
        propRefs.current[i].rotation.y += delta * speed;
      }
      if (blurRefs.current[i]) {
        const ratio = Math.min(1, speed / 48);
        blurRefs.current[i].visible = ratio > 0.12;
        if (blurRefs.current[i].material) {
          blurRefs.current[i].material.opacity = ratio * 0.22;
        }
      }
    }
  });

  return (
    <group
      position={pos}
      rotation={[0, rotY, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        setHovered(true);
        soundEngine.playProbeTick();
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'auto';
        setHovered(false);
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.delta > 6) return;
        const nextIdx = (activeMotorIndex + 1) % 4;
        setActiveMotorIndex(nextIdx);
        soundEngine.playDroneMotor(nextIdx);
      }}
    >
      {/* Generous invisible hit collider so clicking any arm or rotor cycles ESC cleanly */}
      <mesh position={[0, 0.26, 0]}>
        <boxGeometry args={[2.5, 0.62, 2.5]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* 4 Rubberized Landing Skids touching y = 0 */}
      {MOTOR_CORNERS.map(([mx, mz], i) => (
        <mesh
          key={`skid-${i}`}
          position={[mx * 0.88, 0.075, mz * 0.88]}
          material={SHARED_MAT.matteRubber}
          castShadow
        >
          <cylinderGeometry args={[0.042, 0.054, 0.15, 12]} />
        </mesh>
      ))}

      {/* Carbon-Charcoal (#1D1F21) X-Frame Arms (~2.35 x 2.35 span, thickness 0.14 x 0.06) */}
      <mesh position={[0, 0.16, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.46, 0.06, 0.14]} />
        <meshStandardMaterial color="#1D1F21" roughness={0.54} metalness={0.22} />
      </mesh>
      <mesh position={[0, 0.16, 0]} rotation={[0, -Math.PI / 4, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.46, 0.06, 0.14]} />
        <meshStandardMaterial color="#1D1F21" roughness={0.54} metalness={0.22} />
      </mesh>

      {/* Central Power Distribution Board (PDB) */}
      <mesh position={[0, 0.20, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.68, 0.045, 0.68]} />
        <meshStandardMaterial color="#1B1D20" roughness={0.6} />
      </mesh>

      {/* 4 Protruding Brass Hex Standoffs */}
      {[
        [-0.25, -0.25],
        [0.25, -0.25],
        [-0.25, 0.25],
        [0.25, 0.25],
      ].map(([sx, sz], i) => (
        <mesh key={`st-${i}`} position={[sx, 0.265, sz]} material={SHARED_MAT.brass} castShadow>
          <cylinderGeometry args={[0.028, 0.028, 0.11, 6]} />
        </mesh>
      ))}

      {/* Layered Matte-Green Flight Controller PCB (#1F4E3D) */}
      <mesh position={[0, 0.30, 0]} castShadow>
        <boxGeometry args={[0.60, 0.032, 0.60]} />
        <meshStandardMaterial color="#1F4E3D" roughness={0.65} />
      </mesh>

      {/* Tiny Warm-Amber Armed Status LED */}
      <mesh position={[-0.19, 0.324, 0.22]}>
        <sphereGeometry args={[0.022, 12, 12]} />
        <meshStandardMaterial
          color="#E8A23A"
          emissive="#E8A23A"
          emissiveIntensity={1.6}
          toneMapped={false}
        />
      </mesh>

      {/* Top-Mounted Burgundy (#7A2E3A) LiPo Battery + Matte-Black Velcro Strap + XT60 Pigtail */}
      <mesh position={[0, 0.43, 0]} castShadow>
        <boxGeometry args={[0.48, 0.22, 0.78]} />
        <meshStandardMaterial color="#7A2E3A" roughness={0.56} />
      </mesh>
      <mesh position={[0, 0.43, 0]} material={SHARED_MAT.darkPlastic}>
        <boxGeometry args={[0.51, 0.24, 0.16]} />
      </mesh>
      <mesh geometry={pigtailGeo} castShadow>
        <meshStandardMaterial color="#232528" roughness={0.72} />
      </mesh>
      <mesh position={[0.21, 0.22, 0.28]} rotation={[0.2, 0.4, 0]} castShadow>
        <boxGeometry args={[0.09, 0.06, 0.08]} />
        <meshStandardMaterial color="#D49B2A" roughness={0.48} />
      </mesh>

      {/* 4 Arm ESCs + Motor Leads + Scaled Brushless Motors (r=0.21, h=0.18) + 0.95 Props */}
      {MOTOR_CORNERS.map(([mx, mz], idx) => {
        const armAngle = Math.atan2(mx, mz);
        const isRunning = idx === activeMotorIndex;
        return (
          <group key={idx}>
            {/* Heatshrink ESC block mounted midway on carbon arm + tiny twisted leads */}
            <group position={[mx * 0.56, 0.215, mz * 0.56]} rotation={[0, armAngle, 0]}>
              <mesh castShadow>
                <boxGeometry args={[0.15, 0.055, 0.26]} />
                <meshStandardMaterial color="#181A1C" roughness={0.75} />
              </mesh>
              {[-0.032, 0, 0.032].map((lx, wireIdx) => (
                <mesh key={wireIdx} position={[lx, -0.005, 0.21]}>
                  <boxGeometry args={[0.014, 0.014, 0.20]} />
                  <meshStandardMaterial color={wireIdx === 1 ? '#B8523A' : '#25282C'} roughness={0.7} />
                </mesh>
              ))}
            </group>

            {/* Brushless Motor Assembly at Arm Tip */}
            <group position={[mx, 0.19, mz]}>
              {/* Visible Warm Copper Stator Band (#C27D48) peeking through lower gap */}
              <mesh position={[0, 0.055, 0]} material={SHARED_MAT.copperTrace}>
                <cylinderGeometry args={[0.18, 0.18, 0.09, 18]} />
              </mesh>
              {/* Dark Anodized Upper Motor Bell */}
              <mesh position={[0, 0.12, 0]} castShadow>
                <cylinderGeometry args={[0.21, 0.20, 0.11, 20]} />
                <meshStandardMaterial color="#23262A" metalness={0.68} roughness={0.32} />
              </mesh>
              {/* Metallic Silver Rotor Shaft + Recessed Prop Nut */}
              <mesh position={[0, 0.20, 0]} material={SHARED_MAT.aluminum}>
                <cylinderGeometry args={[0.042, 0.042, 0.075, 14]} />
              </mesh>
              <mesh position={[0, 0.235, 0]} material={SHARED_MAT.brass}>
                <cylinderGeometry args={[0.052, 0.058, 0.04, 12]} />
              </mesh>

              {/* Scaled 2-Blade Pitched Propeller (0.95 diameter) */}
              <group ref={(el) => (propRefs.current[idx] = el)} position={[0, 0.205, 0]}>
                <mesh castShadow>
                  <cylinderGeometry args={[0.085, 0.085, 0.036, 14]} />
                  <meshStandardMaterial color={isRunning ? '#C9963B' : '#2A2D32'} roughness={0.48} />
                </mesh>
                <mesh position={[0.24, 0, 0]} rotation={[0.16, 0, 0]} castShadow>
                  <boxGeometry args={[0.46, 0.018, 0.092]} />
                  <meshStandardMaterial color={isRunning ? '#C9963B' : '#2D3136'} roughness={0.46} />
                </mesh>
                <mesh position={[-0.24, 0, 0]} rotation={[-0.16, 0, 0]} castShadow>
                  <boxGeometry args={[0.46, 0.018, 0.092]} />
                  <meshStandardMaterial color={isRunning ? '#C9963B' : '#2D3136'} roughness={0.46} />
                </mesh>
              </group>

              {/* Scaled Semi-Transparent Motion-Blur Disc (radius: 0.48, opacity: 0.22) */}
              <mesh
                ref={(el) => (blurRefs.current[idx] = el)}
                position={[0, 0.208, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
                visible={idx === 0}
              >
                <circleGeometry args={[0.48, 24]} />
                <meshStandardMaterial
                  color="#E2DAC9"
                  transparent
                  opacity={0.22}
                  roughness={0.4}
                  depthWrite={false}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </group>
          </group>
        );
      })}

      {hovered && !selectedId && (
        <Html position={[0, 0.92, 0]} center distanceFactor={11} style={{ pointerEvents: 'none' }}>
          <div className="pointer-events-none whitespace-nowrap rounded border border-[#D4A359]/65 bg-[#1B1E21]/92 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wider text-[#F5F1E8] shadow-lg backdrop-blur-sm">
            BENCH DRONE — MOTOR {activeMotorIndex + 1} TEST (CLICK TO CYCLE)
          </div>
        </Html>
      )}
    </group>
  );
}
