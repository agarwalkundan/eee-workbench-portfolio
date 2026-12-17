import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import {
  ESD_PERIMETER_WAYPOINTS,
  OBSTACLES,
  ROVER_BOUNDS,
  ROVER_RADIUS,
} from '../../data/workbenchLayout';
import { pointerStore } from '../../hooks/useWorkbenchPointer';
import { SHARED_MAT } from '../../scene/sharedGeometries';
import { createEmojiOledController } from '../../scene/textures';
import { soundEngine } from '../../utils/soundEngine';

const ROAM_EMOJIS = ['🤖', '✨', '⚡', '🎧', '📝', '🤔', '😊'];
const WHEEL_RADIUS = 0.135;

function clampToRoverBounds(x, z) {
  return {
    x: Math.max(ROVER_BOUNDS.minX, Math.min(ROVER_BOUNDS.maxX, x)),
    z: Math.max(ROVER_BOUNDS.minZ, Math.min(ROVER_BOUNDS.maxZ, z)),
  };
}

/**
 * Resolve any cursor target (even directly on top of the Oscilloscope or ESD mat)
 * to the closest valid open-wood boundary point outside expanded obstacles.
 */
function resolveSafeTarget(rawX, rawZ, marginRadius) {
  let tx = Math.max(ROVER_BOUNDS.minX, Math.min(ROVER_BOUNDS.maxX, rawX));
  let tz = Math.max(ROVER_BOUNDS.minZ, Math.min(ROVER_BOUNDS.maxZ, rawZ));
  let isClamped = Math.abs(tx - rawX) > 0.005 || Math.abs(tz - rawZ) > 0.005;

  for (let iter = 0; iter < 3; iter++) {
    for (let i = 0; i < OBSTACLES.length; i++) {
      const obs = OBSTACLES[i];
      if (obs.type === 'aabb') {
        const hw = obs.halfW + marginRadius;
        const hd = obs.halfD + marginRadius;
        if (Math.abs(tx - obs.cx) < hw && Math.abs(tz - obs.cz) < hd) {
          isClamped = true;
          // Evaluate all 4 boundary faces; strongly prefer in-bounds faces so rear props never push off-table
          const candidates = [
            { x: obs.cx - hw, z: tz },
            { x: obs.cx + hw, z: tz },
            { x: tx, z: obs.cz - hd },
            { x: tx, z: obs.cz + hd },
          ];
          let best = candidates[0];
          let bestCost = Infinity;
          for (let c = 0; c < candidates.length; c++) {
            const cand = candidates[c];
            const clamped = clampToRoverBounds(cand.x, cand.z);
            const outOfBoundsPenalty =
              (Math.abs(clamped.x - cand.x) + Math.abs(clamped.z - cand.z)) * 25;
            const moveDist = Math.hypot(cand.x - tx, cand.z - tz) + outOfBoundsPenalty;
            if (moveDist < bestCost) {
              bestCost = moveDist;
              best = clamped;
            }
          }
          tx = best.x;
          tz = best.z;
        }
      } else {
        const r = obs.radius + marginRadius;
        const dx = tx - obs.x;
        const dz = tz - obs.z;
        const distSq = dx * dx + dz * dz;
        if (distSq < r * r) {
          isClamped = true;
          const dist = Math.sqrt(distSq);
          let nx;
          let nz;
          if (dist > 0.001) {
            nx = dx / dist;
            nz = dz / dist;
          } else {
            // If exactly on obstacle center, project toward table center so arm/drone never push off-edge
            const toCenterLen = Math.hypot(-obs.x, -obs.z) || 1;
            nx = -obs.x / toCenterLen;
            nz = -obs.z / toCenterLen;
          }
          const candX = obs.x + nx * r;
          const candZ = obs.z + nz * r;
          const clamped = clampToRoverBounds(candX, candZ);
          tx = clamped.x;
          tz = clamped.z;
        }
      }
    }
  }

  return { x: tx, z: tz, isClamped };
}

/**
 * Hard post-integration projection against AABBs, circles, and table bounds
 */
function resolveRoverPhysics(px, pz) {
  let { x, z } = clampToRoverBounds(px, pz);

  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < OBSTACLES.length; i++) {
      const obs = OBSTACLES[i];
      if (obs.type === 'aabb') {
        const hw = obs.halfW + ROVER_RADIUS;
        const hd = obs.halfD + ROVER_RADIUS;
        if (Math.abs(x - obs.cx) < hw && Math.abs(z - obs.cz) < hd) {
          const leftDist = Math.abs(x - (obs.cx - hw));
          const rightDist = Math.abs(obs.cx + hw - x);
          const topDist = Math.abs(z - (obs.cz - hd));
          const botDist = Math.abs(obs.cz + hd - z);
          const minD = Math.min(leftDist, rightDist, topDist, botDist);
          if (minD === leftDist) x = obs.cx - hw;
          else if (minD === rightDist) x = obs.cx + hw;
          else if (minD === topDist) z = obs.cz - hd;
          else z = obs.cz + hd;
        }
      } else {
        const minDist = obs.radius + ROVER_RADIUS;
        const dx = x - obs.x;
        const dz = z - obs.z;
        const distSq = dx * dx + dz * dz;
        if (distSq < minDist * minDist) {
          const dist = Math.sqrt(distSq);
          const nx = dist > 0.0001 ? dx / dist : 1;
          const nz = dist > 0.0001 ? dz / dist : 0;
          x = obs.x + nx * minDist;
          z = obs.z + nz * minDist;
        }
      }
    }
    const clamped = clampToRoverBounds(x, z);
    x = clamped.x;
    z = clamped.z;
  }

  return { x, z };
}

/**
 * Free-Roaming DIY Hardware Rover -> Poetry & Short Stories
 * - Smart target clamping projects cursor hits inside obstacles onto nearest open wood edge
 * - Locked tangential sliding + 0.5s stuck-recovery failsafe prevents wedging behind oscilloscope/ESD
 * - High-luminance 40° tilted dark-glass emoji OLED + warm front desk glow
 */
export default function RoamingBot({
  botPosRef,
  hoveredId,
  selectedId,
  onHover,
  onSelect,
}) {
  const rootRef = useRef();
  const wheelLeftRef = useRef();
  const wheelRightRef = useRef();
  const armLeftRef = useRef();
  const armRightRef = useRef();

  const oledCtrl = useMemo(() => createEmojiOledController(), []);
  const [localHover, setLocalHover] = useState(false);

  const posRef = useRef({ x: 0, z: 2.75 });
  const velRef = useRef({ x: 0, z: 0 });
  const isDrivingRef = useRef(false);
  const yawRef = useRef(0);
  const wheelLeftAngleRef = useRef(0);
  const wheelRightAngleRef = useRef(0);
  const lastEmojiRef = useRef('');
  const lastChirpAtRef = useRef(-10);

  // Tangent slide lock & 0.5s stuck recovery refs
  const slideLocksRef = useRef({});
  const progressTimerRef = useRef(0);
  const progressAnchorRef = useRef({ x: 0, z: 2.75 });
  const stuckDurationRef = useRef(0);
  const escapeTimerRef = useRef(0);
  const escapeTargetRef = useRef({ x: 0, z: 2.65 });
  const lastCursorRef = useRef({ x: 0, z: 2.75 });

  const isSelected = selectedId === 'writing';
  const isHovered = localHover || hoveredId === 'writing';

  const antennaGeo = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= 26; i++) {
      const u = i / 26;
      const ang = u * Math.PI * 7;
      const r = 0.042 * (1 - u * 0.45);
      pts.push(new THREE.Vector3(Math.cos(ang) * r, u * 0.28, Math.sin(ang) * r));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.0085, 6, false);
  }, []);

  useFrame((state, rawDelta) => {
    if (!rootRef.current) return;
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();
    const paused = isHovered || isSelected;

    const rawCursor = pointerStore.hasPointer ? pointerStore.current : { x: 0, z: 2.75 };
    const safeTarget = resolveSafeTarget(rawCursor.x, rawCursor.z, ROVER_RADIUS + 0.04);

    // If user noticeably moves cursor to a new area, cancel escape recovery and reset slide locks
    if (
      Math.hypot(rawCursor.x - lastCursorRef.current.x, rawCursor.z - lastCursorRef.current.z) > 0.9
    ) {
      escapeTimerRef.current = 0;
      stuckDurationRef.current = 0;
      slideLocksRef.current = {};
      lastCursorRef.current.x = rawCursor.x;
      lastCursorRef.current.z = rawCursor.z;
    }

    const px = posRef.current.x;
    const pz = posRef.current.z;

    if (escapeTimerRef.current > 0) {
      escapeTimerRef.current = Math.max(0, escapeTimerRef.current - delta);
    }

    const activeGoal =
      escapeTimerRef.current > 0 ? escapeTargetRef.current : { x: safeTarget.x, z: safeTarget.z };
    const dxToGoal = activeGoal.x - px;
    const dzToGoal = activeGoal.z - pz;
    const distToGoal = Math.hypot(dxToGoal, dzToGoal);

    // Asymmetric arrival hysteresis based on clamped obstacle target vs open wood target
    const stopRadius =
      escapeTimerRef.current > 0 ? 0.45 : safeTarget.isClamped ? 0.35 : 1.20;
    const resumeRadius =
      escapeTimerRef.current > 0 ? 0.70 : safeTarget.isClamped ? 0.65 : 1.60;

    if (isDrivingRef.current && distToGoal < stopRadius) {
      isDrivingRef.current = false;
      stuckDurationRef.current = 0;
    } else if (!isDrivingRef.current && distToGoal > resumeRadius) {
      isDrivingRef.current = true;
    }

    // Rolling 0.5s progress monitor & 1.2s escape waypoint failsafe
    if (!paused && isDrivingRef.current && distToGoal > 0.65 && escapeTimerRef.current <= 0) {
      progressTimerRef.current += delta;
      if (progressTimerRef.current >= 0.5) {
        const moved = Math.hypot(px - progressAnchorRef.current.x, pz - progressAnchorRef.current.z);
        progressAnchorRef.current.x = px;
        progressAnchorRef.current.z = pz;
        const stepPeriod = progressTimerRef.current;
        progressTimerRef.current = 0;

        if (moved < 0.14) {
          stuckDurationRef.current += stepPeriod;
          if (stuckDurationRef.current >= 0.65) {
            stuckDurationRef.current = 0;
            escapeTimerRef.current = 1.2;
            // Pick nearest unobstructed ESD perimeter waypoint at least 0.65 units away
            let bestWp = ESD_PERIMETER_WAYPOINTS[0];
            let bestDist = Infinity;
            for (let w = 0; w < ESD_PERIMETER_WAYPOINTS.length; w++) {
              const wp = ESD_PERIMETER_WAYPOINTS[w];
              const d = Math.hypot(wp[0] - px, wp[1] - pz);
              if (d > 0.65 && d < bestDist) {
                bestDist = d;
                bestWp = wp;
              }
            }
            escapeTargetRef.current = { x: bestWp[0], z: bestWp[1] };
            slideLocksRef.current = {};
          }
        } else {
          stuckDurationRef.current = 0;
        }
      }
    } else {
      progressTimerRef.current = 0;
      progressAnchorRef.current.x = px;
      progressAnchorRef.current.z = pz;
      if (!isDrivingRef.current) stuckDurationRef.current = 0;
    }

    let desiredVx = 0;
    let desiredVz = 0;

    if (!paused && (isDrivingRef.current || escapeTimerRef.current > 0) && distToGoal > 0.001) {
      const maxSpeed = 2.65;
      let steerX = dxToGoal / distToGoal;
      let steerZ = dzToGoal / distToGoal;
      const curSpeed = Math.hypot(velRef.current.x, velRef.current.z);
      const headingX = curSpeed > 0.25 ? velRef.current.x / curSpeed : steerX;
      const headingZ = curSpeed > 0.25 ? velRef.current.z / curSpeed : steerZ;

      // Steering around intermediate AABBs & circles with locked tangent slide signs
      for (let i = 0; i < OBSTACLES.length; i++) {
        const obs = OBSTACLES[i];
        let awayX = 0;
        let awayZ = 0;
        let clearanceDist = Infinity;
        const avoidMargin = 0.42;

        if (obs.type === 'aabb') {
          const hw = obs.halfW + ROVER_RADIUS;
          const hd = obs.halfD + ROVER_RADIUS;
          const cx = Math.max(obs.cx - hw, Math.min(obs.cx + hw, px));
          const cz = Math.max(obs.cz - hd, Math.min(obs.cz + hd, pz));
          const rdx = px - cx;
          const rdz = pz - cz;
          clearanceDist = Math.hypot(rdx, rdz);
          if (clearanceDist < avoidMargin) {
            if (clearanceDist > 0.001) {
              awayX = rdx / clearanceDist;
              awayZ = rdz / clearanceDist;
            } else {
              const penX = hw - Math.abs(px - obs.cx);
              const penZ = hd - Math.abs(pz - obs.cz);
              if (penX < penZ) {
                awayX = px >= obs.cx ? 1 : -1;
              } else {
                awayZ = pz >= obs.cz ? 1 : -1;
              }
            }
          }
        } else {
          const minR = obs.radius + ROVER_RADIUS;
          const odx = px - obs.x;
          const odz = pz - obs.z;
          const od = Math.hypot(odx, odz);
          clearanceDist = od - minR;
          if (clearanceDist < avoidMargin) {
            awayX = od > 0.001 ? odx / od : 1;
            awayZ = od > 0.001 ? odz / od : 0;
          }
        }

        if (clearanceDist < avoidMargin) {
          const w = ((avoidMargin - Math.max(0, clearanceDist)) / avoidMargin) * 2.1;
          const tx = -awayZ;
          const tz = awayX;
          let lockSign = slideLocksRef.current[obs.id];
          if (lockSign !== 1 && lockSign !== -1) {
            if (obs.type === 'aabb') {
              const hw = obs.halfW + ROVER_RADIUS;
              const hd = obs.halfD + ROVER_RADIUS;
              let prefX = 0;
              let prefZ = 0;
              if (Math.abs(awayZ) > Math.abs(awayX)) {
                const leftX = obs.cx - hw;
                const rightX = obs.cx + hw;
                const yEdge = awayZ >= 0 ? obs.cz + hd : obs.cz - hd;
                const oppY = awayZ >= 0 ? obs.cz - hd : obs.cz + hd;
                const needsWrap =
                  awayZ >= 0 ? activeGoal.z < oppY : activeGoal.z > oppY;
                const leftCost =
                  Math.hypot(leftX - px, yEdge - pz) +
                  (needsWrap
                    ? hd * 2 + Math.hypot(activeGoal.x - leftX, activeGoal.z - oppY)
                    : Math.hypot(activeGoal.x - leftX, activeGoal.z - yEdge));
                const rightCost =
                  Math.hypot(rightX - px, yEdge - pz) +
                  (needsWrap
                    ? hd * 2 + Math.hypot(activeGoal.x - rightX, activeGoal.z - oppY)
                    : Math.hypot(activeGoal.x - rightX, activeGoal.z - yEdge));
                prefX = leftCost <= rightCost ? -1 : 1;
              } else {
                const topZ = obs.cz - hd;
                const botZ = obs.cz + hd;
                const xEdge = awayX >= 0 ? obs.cx + hw : obs.cx - hw;
                const oppX = awayX >= 0 ? obs.cx - hw : obs.cx + hw;
                const needsWrap =
                  awayX >= 0 ? activeGoal.x < oppX : activeGoal.x > oppX;
                const topCost =
                  Math.hypot(xEdge - px, topZ - pz) +
                  (needsWrap
                    ? hw * 2 + Math.hypot(activeGoal.x - oppX, activeGoal.z - topZ)
                    : Math.hypot(activeGoal.x - xEdge, activeGoal.z - topZ));
                const botCost =
                  Math.hypot(xEdge - px, botZ - pz) +
                  (needsWrap
                    ? hw * 2 + Math.hypot(activeGoal.x - oppX, activeGoal.z - botZ)
                    : Math.hypot(activeGoal.x - xEdge, activeGoal.z - botZ));
                prefZ = topCost <= botCost ? -1 : 1;
              }
              lockSign = tx * prefX + tz * prefZ >= 0 ? 1 : -1;
            } else {
              const alignDot = tx * (headingX * 0.65 + steerX * 0.35) + tz * (headingZ * 0.65 + steerZ * 0.35);
              lockSign = alignDot >= 0 ? 1 : -1;
            }
            slideLocksRef.current[obs.id] = lockSign;
          }
          steerX += awayX * w + tx * lockSign * (0.95 + w * 0.55);
          steerZ += awayZ * w + tz * lockSign * (0.95 + w * 0.55);
        } else if (clearanceDist > avoidMargin + 0.25 && slideLocksRef.current[obs.id]) {
          delete slideLocksRef.current[obs.id];
        }
      }

      const steerLen = Math.hypot(steerX, steerZ) || 1;
      desiredVx = (steerX / steerLen) * maxSpeed;
      desiredVz = (steerZ / steerLen) * maxSpeed;
    }

    const dampLambda = !paused && (isDrivingRef.current || escapeTimerRef.current > 0) ? 5.8 : 9.5;
    velRef.current.x = THREE.MathUtils.damp(velRef.current.x, desiredVx, dampLambda, delta);
    velRef.current.z = THREE.MathUtils.damp(velRef.current.z, desiredVz, dampLambda, delta);

    const candX = px + velRef.current.x * delta;
    const candZ = pz + velRef.current.z * delta;
    const resolved = resolveRoverPhysics(candX, candZ);

    const stepDx = resolved.x - px;
    const stepDz = resolved.z - pz;
    const stepDist = Math.hypot(stepDx, stepDz);

    posRef.current.x = resolved.x;
    posRef.current.z = resolved.z;

    const linearSpeed = stepDist / Math.max(delta, 0.008);
    const isMoving = !paused && linearSpeed > 0.14;

    const suspBob = isMoving ? Math.abs(Math.sin(t * 9.0)) * 0.01 : 0;
    rootRef.current.position.set(resolved.x, suspBob, resolved.z);

    if (botPosRef?.current) {
      botPosRef.current.set(resolved.x, 0.28, resolved.z);
    }

    // Wrap-safe yaw: face travel heading while moving; once stopped turn to watch lookTarget
    // (clamped within +/- 1.08 rad of camera direction so the upward-tilted OLED stays legible!)
    const camYaw = Math.atan2(
      state.camera.position.x - resolved.x,
      state.camera.position.z - resolved.z
    );
    let targetYaw = camYaw;
    const TWO_PI = Math.PI * 2;

    if (isMoving) {
      targetYaw = Math.atan2(stepDx, stepDz);
    } else if (!paused && pointerStore.hasPointer) {
      const lookYaw = Math.atan2(rawCursor.x - resolved.x, rawCursor.z - resolved.z);
      const rel = (((lookYaw - camYaw + Math.PI) % TWO_PI) + TWO_PI) % TWO_PI - Math.PI;
      targetYaw = camYaw + THREE.MathUtils.clamp(rel, -1.08, 1.08);
    }

    const yawDiff = (((targetYaw - yawRef.current + Math.PI) % TWO_PI) + TWO_PI) % TWO_PI - Math.PI;
    const yawStep = yawDiff * (1 - Math.exp(-7.5 * delta));
    yawRef.current += yawStep;
    rootRef.current.rotation.y = yawRef.current;

    // Spin spoked wheels proportionally to distance + differential turning
    const linearSpin = stepDist / WHEEL_RADIUS;
    const diffSpin = yawStep * 0.85;
    wheelLeftAngleRef.current += linearSpin - diffSpin;
    wheelRightAngleRef.current += linearSpin + diffSpin;

    if (wheelLeftRef.current && wheelRightRef.current) {
      wheelLeftRef.current.rotation.x = wheelLeftAngleRef.current;
      wheelRightRef.current.rotation.x = wheelRightAngleRef.current;
    }

    // Micro-servo arm wave on hover
    if (armLeftRef.current && armRightRef.current) {
      const rightTarget = isHovered
        ? -2.18 + Math.sin(t * 10) * 0.44
        : -0.22 + Math.sin(t * 2.5) * 0.12;
      const leftTarget = isHovered ? -0.32 : -0.22 - Math.sin(t * 2.5) * 0.12;
      armRightRef.current.rotation.x = THREE.MathUtils.damp(
        armRightRef.current.rotation.x,
        rightTarget,
        12,
        delta
      );
      armLeftRef.current.rotation.x = THREE.MathUtils.damp(
        armLeftRef.current.rotation.x,
        leftTarget,
        10,
        delta
      );
    }

    // High-contrast emoji state switching
    let activeEmoji;
    if (isSelected) {
      activeEmoji = Math.floor(t / 2.6) % 2 === 0 ? '📖' : '✍️';
    } else if (isHovered) {
      activeEmoji = '🤩';
    } else if (!isMoving && distToGoal < 0.75 && safeTarget.isClamped) {
      activeEmoji = '👀';
    } else if (!isMoving) {
      activeEmoji = Math.floor(t / 1.8) % 2 === 0 ? '😄' : '👋';
    } else {
      activeEmoji = ROAM_EMOJIS[Math.floor(t / 3.2) % ROAM_EMOJIS.length];
    }

    if (lastEmojiRef.current !== activeEmoji) {
      lastEmojiRef.current = activeEmoji;
      oledCtrl.update(activeEmoji);
    }
  });

  return (
    <group
      ref={rootRef}
      position={[0, 0, 2.75]}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        if (!localHover) {
          setLocalHover(true);
          onHover('writing');
          const nowSec = performance.now() / 1000;
          if (nowSec - lastChirpAtRef.current >= 4.0) {
            lastChirpAtRef.current = nowSec;
            soundEngine.playBotChirp();
          }
        }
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
        soundEngine.playBotChirp();
        onSelect('writing');
      }}
    >
      {/* Enlarged Rover Chassis (~0.72 x 0.40 x 0.80) raised cleanly above wheel axles */}
      <group position={[0, 0.27, 0]}>
        <mesh position={[0, 0.11, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.72, 0.055, 0.80]} />
          <meshStandardMaterial color="#425947" roughness={0.68} metalness={0.08} />
        </mesh>
        <mesh position={[0, -0.11, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.72, 0.055, 0.80]} />
          <meshStandardMaterial color="#425947" roughness={0.68} metalness={0.08} />
        </mesh>
        <mesh position={[0, 0, -0.02]} castShadow receiveShadow>
          <boxGeometry args={[0.60, 0.18, 0.68]} />
          <meshStandardMaterial color="#232528" roughness={0.72} metalness={0.12} />
        </mesh>

        {[
          [-0.29, -0.33],
          [0.29, -0.33],
          [-0.29, 0.33],
          [0.29, 0.33],
        ].map(([sx, sz], idx) => (
          <mesh key={idx} position={[sx, 0, sz]} material={SHARED_MAT.brass} castShadow>
            <cylinderGeometry args={[0.028, 0.028, 0.22, 12]} />
          </mesh>
        ))}

        {/* Oversized 40° Upward-Tilted Dark-Glass OLED Pod (0.82w x 0.58h) */}
        <group position={[0, 0.33, 0.21]} rotation={[-0.70, 0, 0]}>
          <mesh position={[0, 0, -0.028]} castShadow>
            <boxGeometry args={[0.82, 0.58, 0.055]} />
            <meshStandardMaterial color="#191B1E" roughness={0.58} metalness={0.22} />
          </mesh>

          <mesh position={[0, 0, 0.004]}>
            <planeGeometry args={[0.75, 0.52]} />
            <meshStandardMaterial
              color="#050707"
              emissive="#FFFFFF"
              emissiveMap={oledCtrl.texture}
              emissiveIntensity={2.1}
              roughness={0.85}
              metalness={0}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* Warm face glow cast onto workbench directly in front of the robot */}
        <pointLight
          color="#FFE0A3"
          intensity={1.35}
          distance={2.6}
          decay={1.8}
          position={[0, 0.55, 0.65]}
        />

        {/* HC-SR04 Ultrasonic Sensor Eyes perched on Top Brow so OLED stays unobstructed */}
        <group position={[0, 0.36, -0.11]}>
          <mesh position={[0, -0.13, 0]} material={SHARED_MAT.darkPlastic} castShadow>
            <boxGeometry args={[0.18, 0.18, 0.10]} />
          </mesh>
          <mesh castShadow>
            <boxGeometry args={[0.66, 0.15, 0.04]} />
            <meshStandardMaterial color="#2F5D73" roughness={0.58} />
          </mesh>
          {[-0.22, 0.22].map((ex, i) => (
            <group key={i} position={[ex, 0, 0.055]} rotation={[Math.PI / 2, 0, 0]}>
              <mesh material={SHARED_MAT.aluminum} castShadow>
                <cylinderGeometry args={[0.078, 0.078, 0.095, 16]} />
              </mesh>
              <mesh position={[0, 0.05, 0]}>
                <cylinderGeometry args={[0.055, 0.055, 0.008, 14]} />
                <meshStandardMaterial color="#141618" roughness={0.9} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Exposed Mini-PCB Backpack on Rear */}
        <group position={[0, 0.15, -0.26]}>
          <mesh castShadow>
            <boxGeometry args={[0.42, 0.035, 0.28]} />
            <meshStandardMaterial color="#1F4E3D" roughness={0.65} />
          </mesh>
          <mesh position={[0, 0.028, 0]} material={SHARED_MAT.darkPlastic}>
            <boxGeometry args={[0.14, 0.03, 0.14]} />
          </mesh>
          <mesh position={[-0.12, 0.028, 0.06]} material={SHARED_MAT.ceramicTan}>
            <boxGeometry args={[0.07, 0.022, 0.03]} />
          </mesh>
        </group>

        {/* Coiled Copper Wire Antenna */}
        <group position={[0.25, 0.14, -0.31]}>
          <mesh geometry={antennaGeo} material={SHARED_MAT.copperTrace} castShadow />
          <mesh position={[0, 0.285, 0]} material={SHARED_MAT.brass}>
            <sphereGeometry args={[0.024, 12, 12]} />
          </mesh>
        </group>

        {/* Articulated Side Micro-Servo Arms */}
        <group ref={armLeftRef} position={[-0.38, 0.01, 0.04]}>
          <mesh position={[-0.035, 0, 0]} material={SHARED_MAT.darkPlastic} castShadow>
            <boxGeometry args={[0.09, 0.11, 0.16]} />
          </mesh>
          <mesh position={[-0.075, -0.10, 0.05]} rotation={[0.28, 0, 0]} castShadow>
            <boxGeometry args={[0.045, 0.24, 0.062]} />
            <meshStandardMaterial color="#D8CFC0" roughness={0.58} />
          </mesh>
        </group>

        <group ref={armRightRef} position={[0.38, 0.01, 0.04]}>
          <mesh position={[0.035, 0, 0]} material={SHARED_MAT.darkPlastic} castShadow>
            <boxGeometry args={[0.09, 0.11, 0.16]} />
          </mesh>
          <mesh position={[0.075, -0.10, 0.05]} rotation={[0.28, 0, 0]} castShadow>
            <boxGeometry args={[0.045, 0.24, 0.062]} />
            <meshStandardMaterial color="#D8CFC0" roughness={0.58} />
          </mesh>
        </group>
      </group>

      {/* Left & Right Rubberized DC-Motor Wheels with Bright Brass Hubs/Spokes touching y = 0 */}
      {[
        { x: -0.41, ref: wheelLeftRef },
        { x: 0.41, ref: wheelRightRef },
      ].map((w, idx) => (
        <group key={idx} ref={w.ref} position={[w.x, WHEEL_RADIUS, 0.08]}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
            <cylinderGeometry args={[WHEEL_RADIUS, WHEEL_RADIUS, 0.09, 16]} />
            <meshStandardMaterial color="#1D1F21" roughness={0.84} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={SHARED_MAT.brass}>
            <cylinderGeometry args={[0.08, 0.08, 0.094, 14]} />
          </mesh>
          <mesh position={[idx === 0 ? -0.048 : 0.048, 0, 0]}>
            <boxGeometry args={[0.014, 0.16, 0.026]} />
            <meshStandardMaterial color="#E5BE67" roughness={0.42} />
          </mesh>
          <mesh position={[idx === 0 ? -0.048 : 0.048, 0, 0]}>
            <boxGeometry args={[0.014, 0.026, 0.16]} />
            <meshStandardMaterial color="#E5BE67" roughness={0.42} />
          </mesh>
        </group>
      ))}

      {/* Small Rear Swivel Caster Wheel touching y = 0 */}
      <group position={[0, 0.06, -0.34]}>
        <mesh position={[0, 0.06, 0]} material={SHARED_MAT.aluminum}>
          <cylinderGeometry args={[0.036, 0.036, 0.09, 12]} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]} material={SHARED_MAT.darkPlastic} castShadow>
          <cylinderGeometry args={[0.055, 0.055, 0.048, 12]} />
        </mesh>
      </group>

      {isHovered && !selectedId && (
        <Html position={[0, 1.05, 0]} center distanceFactor={9.5} style={{ pointerEvents: 'none' }}>
          <div className="pointer-events-none whitespace-nowrap rounded border border-[#D4A359]/70 bg-[#1B1E21]/92 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wider text-[#F5F1E8] shadow-lg backdrop-blur-sm">
            DIY BOT — POETRY &amp; STORIES
          </div>
        </Html>
      )}
    </group>
  );
}
