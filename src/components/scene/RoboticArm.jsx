import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { WORKBENCH_LAYOUT } from '../../data/workbenchLayout';
import { SHARED_MAT } from '../../scene/sharedGeometries';
import { sampleDelayedPointer } from '../../hooks/useWorkbenchPointer';
import { soundEngine } from '../../utils/soundEngine';

/**
 * Towering Cobot-Scale 4-DOF Robotic Arm (Back-Right Corner) -> Hardware Startup
 * - Standing reach height ~4.7 - 5.2 units, unmistakably taller than oscilloscope & laptop
 * - Industrial pedestal (r=1.18, h=0.55), slewing turret (r=0.88, h=0.70), 2.25 lower & 1.98 upper linkages
 * - Smoothly tracks cursor's 5-second-old path (sampleDelayedPointer(5000)) with wrap-safe yaw
 */
export default function RoboticArm({
  hoveredId,
  selectedId,
  onHover,
  onSelect,
}) {
  const turretRef = useRef();
  const shoulderRef = useRef();
  const elbowRef = useRef();
  const wristRef = useRef();
  const jawLeftRef = useRef();
  const jawRightRef = useRef();

  const [localHover, setLocalHover] = useState(false);
  const demoTimerRef = useRef(0);

  // Smoothed physical joint angles
  const yawRef = useRef(0);
  const shoulderValRef = useRef(-0.18);
  const elbowValRef = useRef(1.05);
  const wristValRef = useRef(0.55);
  const jawValRef = useRef(0.14);
  const prevDelayedRef = useRef({ x: 0, z: 0, valid: false });

  const isHovered = localHover || hoveredId === 'hardwareStartup';
  const isSelected = selectedId === 'hardwareStartup';
  const { pos, rotY } = WORKBENCH_LAYOUT.roboticArm;

  // Thick braided umbilical cable harness looping cleanly across the elbow joint
  const elbowHarnessGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.26, -0.55, -0.10),
      new THREE.Vector3(-0.42, -0.12, -0.36),
      new THREE.Vector3(-0.36, 0.36, -0.30),
      new THREE.Vector3(-0.19, 0.68, -0.08),
    ]);
    return new THREE.TubeGeometry(curve, 18, 0.048, 10, false);
  }, []);

  // Pedestal side power cable feeding into brass cable gland
  const baseCableGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.16, 0.24, -0.36),
      new THREE.Vector3(1.42, 0.14, -0.48),
      new THREE.Vector3(1.52, 0.04, -0.64),
    ]);
    return new THREE.TubeGeometry(curve, 12, 0.036, 8, false);
  }, []);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = clock.getElapsedTime();

    if (demoTimerRef.current > 0) {
      demoTimerRef.current = Math.max(0, demoTimerRef.current - delta);
    }

    const demoActive = demoTimerRef.current > 0;
    let targetYaw = 0;
    let targetShoulder = -0.16 + Math.sin(t * 0.8) * 0.03;
    let targetElbow = 1.04 + Math.cos(t * 0.8) * 0.04;
    let targetWrist = 0.56 + Math.sin(t * 0.8) * 0.02;
    let targetJaw = 0.14 + Math.sin(t * 1.3) * 0.024;

    if (demoActive) {
      // Smooth 2.2s cobot greeting sequence: leans slightly forward, double-pinches jaws
      const p = 1 - demoTimerRef.current / 2.2;
      const reach = Math.sin(p * Math.PI);
      targetYaw = Math.sin(p * Math.PI * 2) * 0.24;
      targetShoulder = -0.16 + reach * 0.48;
      targetElbow = 1.02 - reach * 0.34;
      targetWrist = 0.52 + Math.sin(p * Math.PI * 3) * 0.32;
      targetJaw = 0.05 + Math.abs(Math.sin(p * Math.PI * 4)) * 0.15;
    } else if (!isSelected) {
      // Smooth 5-second delayed mouse tracking
      const delayed = sampleDelayedPointer(5000);
      if (delayed) {
        const dx = delayed.x - pos[0];
        const dz = delayed.z - pos[2];
        targetYaw = Math.atan2(dx, dz) - rotY;

        const d = Math.hypot(dx, dz);
        const reach = THREE.MathUtils.clamp((d - 2.0) / 10.5, 0, 1);

        // Lean forward cleanly (+Z toward delayed cursor) without lowering into the drone
        targetShoulder = THREE.MathUtils.lerp(-0.18, 0.58, reach);
        targetElbow = THREE.MathUtils.lerp(1.18, 0.46, reach);
        targetWrist = THREE.MathUtils.lerp(1.86, 1.54, reach) - (targetShoulder + targetElbow);

        let delayedSpeed = 0;
        if (prevDelayedRef.current.valid) {
          const stepDist = Math.hypot(
            delayed.x - prevDelayedRef.current.x,
            delayed.z - prevDelayedRef.current.z
          );
          delayedSpeed = stepDist / Math.max(delta, 0.008);
        }
        prevDelayedRef.current.x = delayed.x;
        prevDelayedRef.current.z = delayed.z;
        prevDelayedRef.current.valid = true;

        const pulse = Math.min(0.085, delayedSpeed * 0.008);
        targetJaw = 0.11 + pulse + Math.sin(t * 2.4) * 0.02;
      } else {
        prevDelayedRef.current.valid = false;
      }
    } else {
      // Poised tall inspection stance inside left 55% frame
      targetYaw = 0.12;
      targetShoulder = -0.06;
      targetElbow = 0.92;
      targetWrist = 0.48;
      targetJaw = 0.14;
    }

    // Wrap-safe yaw shortest-arc interpolation across -pi/+pi seam
    const TWO_PI = Math.PI * 2;
    const rawDiff = targetYaw - yawRef.current + Math.PI;
    const wrappedDiff = (((rawDiff % TWO_PI) + TWO_PI) % TWO_PI) - Math.PI;
    yawRef.current += wrappedDiff * (1 - Math.exp(-3.0 * delta));

    const pitchLambda = demoActive ? 6.5 : 3.2;
    shoulderValRef.current = THREE.MathUtils.damp(
      shoulderValRef.current,
      targetShoulder,
      pitchLambda,
      delta
    );
    elbowValRef.current = THREE.MathUtils.damp(
      elbowValRef.current,
      targetElbow,
      pitchLambda,
      delta
    );
    wristValRef.current = THREE.MathUtils.damp(
      wristValRef.current,
      targetWrist,
      pitchLambda,
      delta
    );
    jawValRef.current = THREE.MathUtils.damp(jawValRef.current, targetJaw, 7.5, delta);

    if (turretRef.current) turretRef.current.rotation.y = yawRef.current;
    if (shoulderRef.current) shoulderRef.current.rotation.x = shoulderValRef.current;
    if (elbowRef.current) elbowRef.current.rotation.x = elbowValRef.current;
    if (wristRef.current) wristRef.current.rotation.x = wristValRef.current;
    if (jawLeftRef.current && jawRightRef.current) {
      jawLeftRef.current.position.x = -jawValRef.current;
      jawRightRef.current.position.x = jawValRef.current;
    }
  });

  return (
    <group
      position={pos}
      rotation={[0, rotY, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        setLocalHover(true);
        soundEngine.playProbeTick();
        onHover('hardwareStartup');
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'auto';
        setLocalHover(false);
        onHover(null);
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.delta > 6) return;
        demoTimerRef.current = 2.2;
        soundEngine.playRoboticServo();
        onSelect('hardwareStartup');
      }}
    >
      {/* 1. Heavy Industrial Matte Charcoal Base Pedestal (radius: 1.18, height: 0.55) grounded at y = 0 */}
      <mesh position={[0, 0.275, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.14, 1.18, 0.55, 18]} />
        <meshStandardMaterial color="#232528" roughness={0.62} metalness={0.28} />
      </mesh>
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.30, 1.34, 0.12, 18]} />
        <meshStandardMaterial color="#1A1C1F" roughness={0.68} metalness={0.25} />
      </mesh>

      {/* 6 Bold Protruding Brass Hex Mounting Bolts */}
      {Array.from({ length: 6 }).map((_, idx) => {
        const ang = (idx / 6) * Math.PI * 2;
        return (
          <mesh
            key={idx}
            position={[Math.cos(ang) * 1.14, 0.16, Math.sin(ang) * 1.14]}
            material={SHARED_MAT.brass}
            castShadow
          >
            <cylinderGeometry args={[0.088, 0.088, 0.11, 6]} />
          </mesh>
        );
      })}

      {/* Side Brass Cable Gland & Power Cord */}
      <mesh position={[1.15, 0.24, -0.36]} rotation={[0, 0, Math.PI / 2]} material={SHARED_MAT.brass}>
        <cylinderGeometry args={[0.075, 0.075, 0.10, 12]} />
      </mesh>
      <mesh geometry={baseCableGeo} castShadow>
        <meshStandardMaterial color="#17191B" roughness={0.78} />
      </mesh>

      {/* Warm Amber Status LED */}
      <mesh position={[0.58, 0.42, 0.96]}>
        <sphereGeometry args={[0.048, 12, 12]} />
        <meshStandardMaterial
          color="#E8A23A"
          emissive="#E8A23A"
          emissiveIntensity={1.65}
          toneMapped={false}
        />
      </mesh>

      {/* 2. Machined Turret Housing (Yaw Pivot at y = 0.55) */}
      <group ref={turretRef} position={[0, 0.55, 0]}>
        {/* Brushed-Steel Slewing Bearing Collar Ring */}
        <mesh position={[0, 0.04, 0]} material={SHARED_MAT.brushedSteel} castShadow>
          <cylinderGeometry args={[0.94, 0.94, 0.08, 22]} />
        </mesh>

        {/* Matte Olive-Green Turret Drum (radius: 0.88, height: 0.70) */}
        <mesh position={[0, 0.39, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.86, 0.88, 0.70, 20]} />
          <meshStandardMaterial color="#425947" roughness={0.62} metalness={0.14} />
        </mesh>

        {/* Recessed Side Cooling Vents */}
        {[-0.87, 0.87].map((vx, sideIdx) => (
          <group key={sideIdx} position={[vx, 0.40, 0]}>
            {[-0.13, 0, 0.13].map((vy, slotIdx) => (
              <mesh key={slotIdx} position={[0, vy, 0]}>
                <boxGeometry args={[0.04, 0.048, 0.42]} />
                <meshStandardMaterial color="#131517" roughness={0.85} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Shoulder Yoke Cheek Plates */}
        {[-0.36, 0.36].map((cx, i) => (
          <mesh key={i} position={[cx, 0.88, 0]} castShadow>
            <boxGeometry args={[0.12, 0.50, 0.54]} />
            <meshStandardMaterial color="#25282C" roughness={0.55} metalness={0.32} />
          </mesh>
        ))}

        {/* 3. Lower Arm / Shoulder Pitch Pivot (local y = 1.00, world y = 1.55) */}
        <group ref={shoulderRef} position={[0, 1.00, 0]}>
          {/* Harmonic-Drive Actuator Drum */}
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.34, 0.34, 0.94, 18]} />
            <meshStandardMaterial color="#1E2024" roughness={0.52} metalness={0.32} />
          </mesh>
          {[-0.49, 0.49].map((cx, i) => (
            <mesh
              key={i}
              position={[cx, 0, 0]}
              rotation={[0, 0, Math.PI / 2]}
              material={i === 1 ? SHARED_MAT.aluminum : SHARED_MAT.brass}
            >
              <cylinderGeometry args={[0.23, 0.23, 0.055, 16]} />
            </mesh>
          ))}

          {/* Twin Parallel Brushed-Aluminum & Olive Plates (length: 2.25, width: 0.44) */}
          {[-0.22, 0.22].map((px, i) => (
            <group key={i} position={[px, 1.125, 0]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[0.095, 2.25, 0.44]} />
                <meshStandardMaterial color="#3A4E3F" roughness={0.56} metalness={0.24} />
              </mesh>
              <mesh position={[i === 0 ? -0.052 : 0.052, 0, 0]} material={SHARED_MAT.aluminum}>
                <boxGeometry args={[0.025, 1.88, 0.18]} />
              </mesh>
            </group>
          ))}

          {/* Internal Brass Cross-Tie Rods */}
          {[0.65, 1.55].map((ry, idx) => (
            <mesh key={idx} position={[0, ry, 0]} rotation={[0, 0, Math.PI / 2]} material={SHARED_MAT.brass}>
              <cylinderGeometry args={[0.06, 0.06, 0.44, 12]} />
            </mesh>
          ))}

          {/* 4. Upper Arm / Elbow Pitch Pivot (local y = 2.25) */}
          <group ref={elbowRef} position={[0, 2.25, 0]}>
            {/* Elbow Harmonic-Drive Actuator Drum */}
            <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.27, 0.27, 0.72, 18]} />
              <meshStandardMaterial color="#23262A" roughness={0.52} metalness={0.32} />
            </mesh>
            <mesh position={[-0.38, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={SHARED_MAT.brass}>
              <cylinderGeometry args={[0.17, 0.17, 0.055, 16]} />
            </mesh>

            {/* Thick Braided Matte-Black Umbilical Harness spanning Elbow */}
            <mesh geometry={elbowHarnessGeo} castShadow>
              <meshStandardMaterial color="#16181A" roughness={0.78} />
            </mesh>

            {/* Tapered Dual-Beam Industrial Forearm Linkage (length: 1.98, width: 0.34) */}
            <mesh position={[0, 0.99, 0]} material={SHARED_MAT.aluminum} castShadow receiveShadow>
              <boxGeometry args={[0.22, 1.98, 0.34]} />
            </mesh>
            <mesh position={[0, 0.99, 0.185]} castShadow>
              <boxGeometry args={[0.13, 1.56, 0.04]} />
              <meshStandardMaterial color="#425947" roughness={0.60} />
            </mesh>
            <mesh position={[0, 0.99, -0.185]} castShadow>
              <boxGeometry args={[0.13, 1.56, 0.04]} />
              <meshStandardMaterial color="#425947" roughness={0.60} />
            </mesh>

            {/* 5. Wrist Pitch & Heavy 2-Finger Parallel Gripper (0.72 long jaws + rubber pads) */}
            <group ref={wristRef} position={[0, 1.98, 0]}>
              <mesh material={SHARED_MAT.darkPlastic} castShadow>
                <cylinderGeometry args={[0.18, 0.20, 0.25, 16]} />
              </mesh>
              <mesh position={[0, 0.18, 0]} material={SHARED_MAT.darkPlastic} castShadow>
                <boxGeometry args={[0.68, 0.14, 0.21]} />
              </mesh>

              {/* Left Finger */}
              <group ref={jawLeftRef} position={[-0.14, 0.25, 0]}>
                <mesh
                  position={[-0.045, 0.29, 0.04]}
                  rotation={[0.12, 0, -0.16]}
                  material={SHARED_MAT.brushedSteel}
                  castShadow
                >
                  <boxGeometry args={[0.085, 0.72, 0.135]} />
                </mesh>
                <mesh
                  position={[0.025, 0.48, 0.055]}
                  rotation={[0.12, 0, -0.16]}
                  material={SHARED_MAT.matteRubber}
                >
                  <boxGeometry args={[0.04, 0.34, 0.12]} />
                </mesh>
              </group>

              {/* Right Finger */}
              <group ref={jawRightRef} position={[0.14, 0.25, 0]}>
                <mesh
                  position={[0.045, 0.29, 0.04]}
                  rotation={[0.12, 0, 0.16]}
                  material={SHARED_MAT.brushedSteel}
                  castShadow
                >
                  <boxGeometry args={[0.085, 0.72, 0.135]} />
                </mesh>
                <mesh
                  position={[-0.025, 0.48, 0.055]}
                  rotation={[0.12, 0, 0.16]}
                  material={SHARED_MAT.matteRubber}
                >
                  <boxGeometry args={[0.04, 0.34, 0.12]} />
                </mesh>
              </group>
            </group>
          </group>
        </group>
      </group>

      {isHovered && !selectedId && (
        <Html position={[0, 5.15, 0]} center distanceFactor={13} style={{ pointerEvents: 'none' }}>
          <div className="pointer-events-none whitespace-nowrap rounded border border-[#D4A359]/65 bg-[#1B1E21]/92 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wider text-[#F5F1E8] shadow-lg backdrop-blur-sm">
            ROBOTIC ARM — HARDWARE STARTUP (TRACKS CURSOR -5s)
          </div>
        </Html>
      )}
    </group>
  );
}
