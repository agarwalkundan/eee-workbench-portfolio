import { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { BOARD_HALF_H, COMPONENT_ANCHORS } from './boardLayout';
import { COMPONENT_META, SKILL_CATEGORIES } from '../data/portfolioData';
import { SHARED_GEO, SHARED_MAT } from './sharedGeometries';
import { soundEngine } from '../utils/soundEngine';
import {
  createBatteryWrapTexture,
  createIcTopTexture,
  createLcdDisplayController,
  createCapacitorWrapTexture,
} from './textures';

/**
 * Shared interactive wrapper: handles hover lift, cursor, click vs drag guard,
 * and floating crisp HUD callout tag in overview mode.
 */
function InteractivePart({
  id,
  anchorPos = [0, 0, 0],
  hudOffset = [0, 0.65, 0],
  customHudLabel,
  hoveredId,
  selectedId,
  onHover,
  onSelect,
  disableHoverLift = false,
  children,
}) {
  const groupRef = useRef();
  const isHovered = hoveredId === id;
  const isSelected = selectedId === id;

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const targetY = !disableHoverLift && isHovered && !isSelected ? 0.032 : 0;
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetY,
      1 - Math.exp(-12 * delta)
    );
  });

  const label = customHudLabel || COMPONENT_META[id]?.hudTag || id.toUpperCase();

  return (
    <group
      ref={groupRef}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        soundEngine.playProbeTick();
        onHover(id);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'auto';
        onHover(null);
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.delta > 6) return;
        onSelect(id);
      }}
    >
      {children}

      {/* Hover HUD tag shown only when not already zoomed into a component */}
      {isHovered && !selectedId && (
        <Html
          position={[
            anchorPos[0] + hudOffset[0],
            BOARD_HALF_H + hudOffset[1],
            anchorPos[2] + hudOffset[2],
          ]}
          center
          distanceFactor={8}
          zIndexRange={[20, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div className="pointer-events-none whitespace-nowrap rounded border border-[#D4A359]/60 bg-[#1B1E21]/92 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wider text-[#F5F1E8] shadow-lg backdrop-blur-sm">
            {label}
          </div>
        </Html>
      )}
    </group>
  );
}

/**
 * 1. V_in: 9V Deep Burgundy Battery + Interactive PWR Slide Switch
 */
export function BatteryAndSwitch({
  hoveredId,
  selectedId,
  onHover,
  onSelect,
  onHoverSubLabel,
}) {
  const batteryTex = useMemo(() => createBatteryWrapTexture(), []);

  // Curved snap leads from battery clip to perfboard solder pads
  const { redLeadGeo, blackLeadGeo } = useMemo(() => {
    const redCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.14, BOARD_HALF_H + 0.19, -0.34),
      new THREE.Vector3(-1.98, BOARD_HALF_H + 0.24, -0.32),
      new THREE.Vector3(-1.82, BOARD_HALF_H + 0.14, -0.46),
      new THREE.Vector3(-1.74, BOARD_HALF_H + 0.03, -0.58),
    ]);
    const blackCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.38, BOARD_HALF_H + 0.19, -0.34),
      new THREE.Vector3(-2.18, BOARD_HALF_H + 0.18, -0.26),
      new THREE.Vector3(-1.96, BOARD_HALF_H + 0.11, -0.34),
      new THREE.Vector3(-1.94, BOARD_HALF_H + 0.03, -0.44),
    ]);
    return {
      redLeadGeo: new THREE.TubeGeometry(redCurve, 20, 0.016, 8, false),
      blackLeadGeo: new THREE.TubeGeometry(blackCurve, 20, 0.016, 8, false),
    };
  }, []);

  const anchor = COMPONENT_ANCHORS.vin;

  return (
    <InteractivePart
      id="vin"
      anchorPos={anchor.center}
      hudOffset={anchor.hudOffset}
      hoveredId={hoveredId}
      selectedId={selectedId}
      onHover={(val) => {
        onHoverSubLabel(null);
        onHover(val);
      }}
      onSelect={onSelect}
    >
      {/* 9V Battery lying horizontally inside top-left bracket */}
      <group position={[-2.30, BOARD_HALF_H + 0.185, -0.94]}>
        {/* Deep burgundy metal jacket */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.56, 0.35, 0.88]} />
          <meshStandardMaterial map={batteryTex} roughness={0.42} metalness={0.28} />
        </mesh>

        {/* Bottom phenolic cap */}
        <mesh position={[0, 0, -0.455]} material={SHARED_MAT.darkPlastic} castShadow>
          <boxGeometry args={[0.55, 0.34, 0.04]} />
        </mesh>

        {/* Front terminal phenolic deck */}
        <mesh position={[0, 0, 0.455]} material={SHARED_MAT.darkPlastic} castShadow>
          <boxGeometry args={[0.55, 0.34, 0.04]} />
        </mesh>

        {/* Brushed brass positive & negative snap terminals */}
        <mesh position={[0.14, 0.02, 0.50]} rotation={[Math.PI / 2, 0, 0]} material={SHARED_MAT.brass} castShadow>
          <cylinderGeometry args={[0.055, 0.062, 0.075, 6]} />
        </mesh>
        <mesh position={[-0.14, 0.02, 0.50]} rotation={[Math.PI / 2, 0, 0]} material={SHARED_MAT.brass} castShadow>
          <cylinderGeometry args={[0.068, 0.055, 0.075, 16]} />
        </mesh>

        {/* Snap-on dark clip cap */}
        <mesh position={[0, 0.02, 0.555]} material={SHARED_MAT.darkPlastic} castShadow>
          <boxGeometry args={[0.46, 0.19, 0.065]} />
        </mesh>
      </group>

      {/* Red & Black battery clip leads + solder cones */}
      <mesh geometry={redLeadGeo} castShadow>
        <meshStandardMaterial color="#9E383C" roughness={0.62} />
      </mesh>
      <mesh geometry={blackLeadGeo} castShadow>
        <meshStandardMaterial color="#232528" roughness={0.62} />
      </mesh>
      <mesh geometry={SHARED_GEO.solderCone} material={SHARED_MAT.solder} position={[-1.74, BOARD_HALF_H + 0.002, -0.58]} />
      <mesh geometry={SHARED_GEO.solderCone} material={SHARED_MAT.solder} position={[-1.94, BOARD_HALF_H + 0.002, -0.44]} />

      {/* Physical Slide Switch (PWR — Always ON) */}
      <group position={[-1.42, BOARD_HALF_H, -0.98]}>
        {/* Steel mounting frame */}
        <mesh position={[0, 0.075, 0]} material={SHARED_MAT.aluminum} castShadow>
          <boxGeometry args={[0.20, 0.12, 0.34]} />
        </mesh>
        {/* Recessed black track */}
        <mesh position={[0, 0.136, 0]} material={SHARED_MAT.darkPlastic}>
          <boxGeometry args={[0.09, 0.014, 0.24]} />
        </mesh>
        {/* Sliding actuator nub locked ON */}
        <mesh position={[0, 0.185, -0.055]} castShadow>
          <boxGeometry args={[0.085, 0.10, 0.095]} />
          <meshStandardMaterial color="#1A1C1E" roughness={0.5} metalness={0.12} />
        </mesh>
        {/* 3 soldered switch pins */}
        {[-0.11, 0, 0.11].map((pz, idx) => (
          <mesh key={idx} geometry={SHARED_GEO.solderCone} material={SHARED_MAT.solder} position={[0, 0.002, pz]} />
        ))}
        {/* Always-on green board power pilot LED */}
        <mesh position={[0, 0.04, 0.24]}>
          <sphereGeometry args={[0.036, 12, 12]} />
          <meshStandardMaterial
            color="#5E9B5A"
            emissive="#4A8E46"
            emissiveIntensity={1.1}
            roughness={0.25}
          />
        </mesh>
      </group>
    </InteractivePart>
  );
}

/**
 * 2. U1: STM32F4 Microcontroller QFP Package with 16 Gull-Wing Pins & Solder Cones
 */
export function MicrocontrollerIC({ hoveredId, selectedId, onHover, onSelect }) {
  const topTex = useMemo(() => createIcTopTexture(), []);
  const anchor = COMPONENT_ANCHORS.u1;

  // Build gull-wing pin geometry along +X, then rotate 90° around Y for the 4 sides
  const gullWingGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.32, 0.072, 0),
      new THREE.Vector3(0.37, 0.072, 0),
      new THREE.Vector3(0.415, 0.018, 0),
      new THREE.Vector3(0.485, 0.012, 0),
    ]);
    return new THREE.TubeGeometry(curve, 12, 0.015, 6, false);
  }, []);

  const pinOffsets = [-0.209, -0.07, 0.07, 0.209];
  const padDist = 0.47;

  return (
    <InteractivePart
      id="u1"
      anchorPos={anchor.center}
      hudOffset={anchor.hudOffset}
      hoveredId={hoveredId}
      selectedId={selectedId}
      onHover={onHover}
      onSelect={onSelect}
    >
      <group position={[0, BOARD_HALF_H, -0.02]}>
        {/* Lower QFP epoxy skirt */}
        <mesh position={[0, 0.055, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.68, 0.08, 0.68]} />
          <meshStandardMaterial color="#1E2023" roughness={0.62} metalness={0.08} />
        </mesh>
        {/* Upper beveled epoxy cap with laser-etched STM32F4 canvas texture */}
        <mesh position={[0, 0.105, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.63, 0.035, 0.63]} />
          <meshStandardMaterial map={topTex} roughness={0.55} metalness={0.12} />
        </mesh>

        {/* 16 Gull-wing leads & solder cones (4 per side) */}
        {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((rotY, sideIdx) => (
          <group key={sideIdx} rotation={[0, rotY, 0]}>
            {pinOffsets.map((off, pIdx) => (
              <group key={pIdx}>
                <mesh
                  geometry={gullWingGeo}
                  material={SHARED_MAT.tinnedLead}
                  position={[0, 0, off]}
                  castShadow
                />
                <mesh
                  geometry={SHARED_GEO.solderCone}
                  material={SHARED_MAT.solder}
                  position={[padDist, 0.002, off]}
                />
              </group>
            ))}
          </group>
        ))}
      </group>
    </InteractivePart>
  );
}

/**
 * 3. DISP1: 16x2 Character LCD Module (Dark-Olive Backlit Canvas + 16 Header Pins)
 */
export function LcdModule({ hoveredId, selectedId, onHover, onSelect }) {
  const lcdCtrl = useMemo(() => createLcdDisplayController(), []);
  const anchor = COMPONENT_ANCHORS.disp1;

  useEffect(() => {
    lcdCtrl.update(true, 'BMSCE // EEE', 'BENGALURU');
  }, [lcdCtrl]);

  const pinCount = 16;
  const pinStart = -0.825;
  const pinStep = 0.11;

  return (
    <InteractivePart
      id="disp1"
      anchorPos={anchor.center}
      hudOffset={anchor.hudOffset}
      hoveredId={hoveredId}
      selectedId={selectedId}
      onHover={onHover}
      onSelect={onSelect}
    >
      <group position={[1.80, BOARD_HALF_H, -1.00]}>
        {/* 16 Gold header pins connecting LCD carrier to perfboard */}
        {Array.from({ length: pinCount }).map((_, idx) => {
          const px = pinStart + idx * pinStep;
          return (
            <group key={idx} position={[px, 0, 0.44]}>
              <mesh position={[0, 0.075, 0]} material={SHARED_MAT.goldPin} castShadow>
                <boxGeometry args={[0.022, 0.15, 0.022]} />
              </mesh>
              <mesh geometry={SHARED_GEO.solderCone} material={SHARED_MAT.solder} position={[0, 0.002, 0]} />
            </group>
          );
        })}

        {/* Rear black plastic header spacer bar */}
        <mesh position={[0, 0.06, 0.44]} material={SHARED_MAT.darkPlastic}>
          <boxGeometry args={[1.82, 0.045, 0.075]} />
        </mesh>

        {/* LCD Module Carrier PCB */}
        <mesh position={[0, 0.135, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.06, 0.045, 1.02]} />
          <meshStandardMaterial color="#1B3C2D" roughness={0.62} metalness={0.08} />
        </mesh>

        {/* 4 corner brass mounting screws on module carrier */}
        {[
          [-0.95, -0.43],
          [0.95, -0.43],
          [-0.95, 0.43],
          [0.95, 0.43],
        ].map(([sx, sz], idx) => (
          <mesh key={idx} position={[sx, 0.165, sz]} material={SHARED_MAT.brass}>
            <cylinderGeometry args={[0.036, 0.036, 0.02, 12]} />
          </mesh>
        ))}

        {/* Contrast trimpot RV1 on carrier top-left */}
        <group position={[-0.86, 0.18, -0.34]}>
          <mesh castShadow>
            <boxGeometry args={[0.14, 0.06, 0.14]} />
            <meshStandardMaterial color="#2D5770" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.032, 0]} material={SHARED_MAT.brass}>
            <cylinderGeometry args={[0.038, 0.038, 0.01, 12]} />
          </mesh>
        </group>

        {/* Matte black bezel frame */}
        <mesh position={[0, 0.21, 0.02]} castShadow receiveShadow>
          <boxGeometry args={[1.82, 0.11, 0.74]} />
          <meshStandardMaterial color="#1A1C1F" roughness={0.48} metalness={0.18} />
        </mesh>

        {/* Recessed classic dark-olive 16x2 backlit LCD glass (always ON) */}
        <mesh position={[0, 0.268, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.56, 0.52]} />
          <meshStandardMaterial
            map={lcdCtrl.texture}
            roughness={0.28}
            metalness={0.05}
            emissive="#8BB058"
            emissiveMap={lcdCtrl.texture}
            emissiveIntensity={1.05}
          />
        </mesh>
      </group>
    </InteractivePart>
  );
}

/**
 * 4. R1–R4 + POT1: Ceramic Tan Resistor Bank & Interactive Knurled Potentiometer
 */
const RESISTOR_SPECS = [
  { z: 0.58, bands: ['#7A2E3A', '#4F6638', '#C9963B', '#D4A359'] },
  { z: 0.80, bands: ['#7A2E3A', '#232528', '#B8523A', '#D4A359'] },
  { z: 1.02, bands: ['#4F6638', '#232528', '#7A2E3A', '#D4A359'] },
  { z: 1.24, bands: ['#B8523A', '#B8523A', '#7A2E3A', '#D4A359'] },
];

export function ResistorPotBank({
  hoveredId,
  selectedId,
  onHover,
  onSelect,
  potIndex,
  onRotatePot,
  onHoverSubLabel,
}) {
  const knobRef = useRef();
  const anchor = COMPONENT_ANCHORS.skills;
  const activePotSpec = SKILL_CATEGORIES[potIndex] || SKILL_CATEGORIES[0];

  useFrame((_, delta) => {
    if (!knobRef.current) return;
    knobRef.current.rotation.y = THREE.MathUtils.lerp(
      knobRef.current.rotation.y,
      -activePotSpec.potAngle,
      1 - Math.exp(-12 * delta)
    );
  });

  return (
    <InteractivePart
      id="skills"
      anchorPos={anchor.center}
      hudOffset={anchor.hudOffset}
      hoveredId={hoveredId}
      selectedId={selectedId}
      onHover={(val) => {
        onHoverSubLabel(null);
        onHover(val);
      }}
      onSelect={onSelect}
    >
      {/* Four ceramic tan axial resistors (R1-R4) */}
      {RESISTOR_SPECS.map((res, rIdx) => (
        <group key={rIdx} position={[-2.28, BOARD_HALF_H, res.z]}>
          {/* Ceramic tan dog-bone body */}
          <mesh position={[0, 0.075, 0]} geometry={SHARED_GEO.resistorBody} material={SHARED_MAT.ceramicTan} castShadow />

          {/* Four matte resistor color bands */}
          {[-0.095, -0.032, 0.032, 0.095].map((bx, bIdx) => (
            <mesh key={bIdx} position={[bx, 0.075, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.0455, 0.0455, 0.028, 16]} />
              <meshStandardMaterial color={res.bands[bIdx]} roughness={0.62} />
            </mesh>
          ))}

          {/* Horizontal tinned lead bar */}
          <mesh position={[0, 0.075, 0]} rotation={[0, 0, Math.PI / 2]} material={SHARED_MAT.tinnedLead}>
            <cylinderGeometry args={[0.011, 0.011, 0.68, 8]} />
          </mesh>

          {/* Left & Right bent vertical legs + solder cones */}
          {[-0.34, 0.34].map((lx, lIdx) => (
            <group key={lIdx} position={[lx, 0, 0]}>
              <mesh position={[0, 0.04, 0]} material={SHARED_MAT.tinnedLead}>
                <cylinderGeometry args={[0.011, 0.011, 0.08, 8]} />
              </mesh>
              <mesh geometry={SHARED_GEO.solderCone} material={SHARED_MAT.solder} position={[0, 0.002, 0]} />
            </group>
          ))}
        </group>
      ))}

      {/* Rotary Potentiometer (POT1) with Knurled Metallic Knob */}
      <group
        position={[-1.18, BOARD_HALF_H, 1.04]}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          onHoverSubLabel(`POT1 — CLICK TO ROTATE (${activePotSpec.label.toUpperCase()})`);
          onHover('skills');
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'auto';
          onHoverSubLabel(null);
          onHover(null);
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > 6) return;
          onRotatePot();
          if (selectedId !== 'skills') {
            onSelect('skills');
          }
        }}
      >
        {/* Potentiometer body housing */}
        <mesh position={[0, 0.11, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.42, 0.18, 0.42]} />
          <meshStandardMaterial color="#2D434F" roughness={0.55} metalness={0.14} />
        </mesh>

        {/* Brass threaded collar & nut */}
        <mesh position={[0, 0.225, 0]} material={SHARED_MAT.brass} castShadow>
          <cylinderGeometry args={[0.11, 0.11, 0.05, 6]} />
        </mesh>

        {/* 3 soldered potentiometer leads */}
        {[-0.12, 0, 0.12].map((px, idx) => (
          <group key={idx} position={[px, 0, -0.22]}>
            <mesh position={[0, 0.05, 0]} material={SHARED_MAT.tinnedLead}>
              <cylinderGeometry args={[0.014, 0.014, 0.10, 8]} />
            </mesh>
            <mesh geometry={SHARED_GEO.solderCone} material={SHARED_MAT.solder} position={[0, 0.002, 0]} />
          </group>
        ))}

        {/* Rotating knurled aluminum knob */}
        <group ref={knobRef} position={[0, 0.25, 0]}>
          {/* Inner knob drum */}
          <mesh position={[0, 0.13, 0]} material={SHARED_MAT.aluminum} castShadow>
            <cylinderGeometry args={[0.165, 0.175, 0.24, 24]} />
          </mesh>
          {/* Knurled vertical ribs around perimeter */}
          {Array.from({ length: 16 }).map((_, idx) => {
            const ang = (idx / 16) * Math.PI * 2;
            return (
              <mesh
                key={idx}
                position={[Math.cos(ang) * 0.168, 0.13, Math.sin(ang) * 0.168]}
                rotation={[0, -ang, 0]}
                material={SHARED_MAT.aluminum}
              >
                <boxGeometry args={[0.014, 0.22, 0.018]} />
              </mesh>
            );
          })}
          {/* Top chamfered cap */}
          <mesh position={[0, 0.255, 0]} castShadow>
            <cylinderGeometry args={[0.145, 0.165, 0.02, 24]} />
            <meshStandardMaterial color="#34383D" roughness={0.45} metalness={0.35} />
          </mesh>
          {/* Crisp pointer indicator notch */}
          <mesh position={[0, 0.266, -0.085]}>
            <boxGeometry args={[0.024, 0.012, 0.12]} />
            <meshStandardMaterial color="#C9963B" roughness={0.4} />
          </mesh>
        </group>
      </group>
    </InteractivePart>
  );
}

/**
 * 5. SW1: Forest Olive Toggle Relay / Switch with Flippable Metallic Lever
 */
export function ToggleRelaySwitch({
  hoveredId,
  selectedId,
  onHover,
  onSelect,
  relayClosed,
  onToggleRelay,
}) {
  const leverRef = useRef();
  const anchor = COMPONENT_ANCHORS.sw1;

  useFrame((_, delta) => {
    if (!leverRef.current) return;
    const targetRotZ = relayClosed ? -0.44 : 0.44;
    leverRef.current.rotation.z = THREE.MathUtils.lerp(
      leverRef.current.rotation.z,
      targetRotZ,
      1 - Math.exp(-15 * delta)
    );
  });

  return (
    <InteractivePart
      id="sw1"
      anchorPos={anchor.center}
      hudOffset={anchor.hudOffset}
      customHudLabel={relayClosed ? 'SW1 — EXPERIENCE (CLOSED)' : 'SW1 — EXPERIENCE (OPEN)'}
      hoveredId={hoveredId}
      selectedId={selectedId}
      onHover={onHover}
      onSelect={() => {
        onToggleRelay();
        onSelect('sw1');
      }}
    >
      <group position={[1.54, BOARD_HALF_H, 0.14]}>
        {/* Forest olive housing (#3B5946) */}
        <mesh position={[0, 0.125, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.68, 0.23, 0.54]} />
          <meshStandardMaterial color="#3B5946" roughness={0.55} metalness={0.08} />
        </mesh>

        {/* Top recessed bezel plate */}
        <mesh position={[0, 0.244, 0]}>
          <boxGeometry args={[0.56, 0.015, 0.42]} />
          <meshStandardMaterial color="#2D4536" roughness={0.6} />
        </mesh>

        {/* Brass mounting nut & threaded collar */}
        <mesh position={[0, 0.27, 0]} material={SHARED_MAT.brass} castShadow>
          <cylinderGeometry args={[0.095, 0.095, 0.045, 6]} />
        </mesh>
        <mesh position={[0, 0.305, 0]} material={SHARED_MAT.aluminum} castShadow>
          <cylinderGeometry args={[0.062, 0.068, 0.04, 16]} />
        </mesh>

        {/* Pivoting metallic toggle lever */}
        <group ref={leverRef} position={[0, 0.31, 0]}>
          <mesh position={[0, 0.15, 0]} material={SHARED_MAT.aluminum} castShadow>
            <cylinderGeometry args={[0.036, 0.022, 0.30, 14]} />
          </mesh>
          <mesh position={[0, 0.30, 0]} material={SHARED_MAT.aluminum} castShadow>
            <sphereGeometry args={[0.036, 14, 14]} />
          </mesh>
        </group>

        {/* 4 soldered relay terminal pins */}
        {[
          [-0.24, -0.18],
          [0.24, -0.18],
          [-0.24, 0.18],
          [0.24, 0.18],
        ].map(([px, pz], idx) => (
          <mesh key={idx} geometry={SHARED_GEO.solderCone} material={SHARED_MAT.solder} position={[px, 0.002, pz]} />
        ))}
      </group>
    </InteractivePart>
  );
}

/**
 * 6. C1–C2: Slate-Teal Electrolytic Capacitor Bank with Silver Stripe & Scored Aluminum Tops
 */
function ElectrolyticCapacitor({ position, radius, height, tex }) {
  return (
    <group position={position}>
      {/* Black rubber base gasket */}
      <mesh position={[0, 0.025, 0]} material={SHARED_MAT.darkPlastic} castShadow>
        <cylinderGeometry args={[radius * 0.98, radius * 0.98, 0.045, 24]} />
      </mesh>

      {/* Slate-teal cylinder sleeve with silver polarity stripe */}
      <mesh position={[0, height / 2 + 0.02, 0]} rotation={[0, -0.6, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, height, 28, 1, true]} />
        <meshStandardMaterial map={tex} roughness={0.44} metalness={0.14} />
      </mesh>

      {/* Top rolled shoulder */}
      <mesh position={[0, height + 0.02, 0]} material={SHARED_MAT.aluminum} castShadow>
        <cylinderGeometry args={[radius * 0.88, radius, 0.025, 24]} />
      </mesh>

      {/* Scored aluminum vent top cap */}
      <mesh position={[0, height + 0.034, 0]} material={SHARED_MAT.aluminum}>
        <cylinderGeometry args={[radius * 0.87, radius * 0.87, 0.008, 24]} />
      </mesh>
      {/* Cross-vent score lines */}
      <mesh position={[0, height + 0.039, 0]}>
        <boxGeometry args={[radius * 1.15, 0.003, 0.009]} />
        <meshStandardMaterial color="#7C858E" roughness={0.4} metalness={0.6} />
      </mesh>
      <mesh position={[0, height + 0.039, 0]}>
        <boxGeometry args={[0.009, 0.003, radius * 1.15]} />
        <meshStandardMaterial color="#7C858E" roughness={0.4} metalness={0.6} />
      </mesh>

      {/* Dual leads + solder cones */}
      {[-radius * 0.38, radius * 0.38].map((lx, idx) => (
        <mesh key={idx} geometry={SHARED_GEO.solderCone} material={SHARED_MAT.solder} position={[lx, 0.002, 0]} />
      ))}
    </group>
  );
}

export function CapacitorBank({ hoveredId, selectedId, onHover, onSelect }) {
  const c1Tex = useMemo(() => createCapacitorWrapTexture('470µF', '25V'), []);
  const c2Tex = useMemo(() => createCapacitorWrapTexture('100µF', '16V'), []);
  const anchor = COMPONENT_ANCHORS.c1c2;

  return (
    <InteractivePart
      id="c1c2"
      anchorPos={anchor.center}
      hudOffset={anchor.hudOffset}
      hoveredId={hoveredId}
      selectedId={selectedId}
      onHover={onHover}
      onSelect={onSelect}
    >
      <ElectrolyticCapacitor position={[-0.35, BOARD_HALF_H, 1.22]} radius={0.185} height={0.46} tex={c1Tex} />
      <ElectrolyticCapacitor position={[0.28, BOARD_HALF_H, 1.22]} radius={0.14} height={0.36} tex={c2Tex} />
    </InteractivePart>
  );
}

/**
 * 7. LED1–LED3: Three Domed 5mm Status LEDs + Current-Limiting Resistors
 */
const LED_SPECS = [
  { x: 1.12, color: '#D98A2B', offColor: '#694923', emissive: '#CC7A1A' }, // warm amber
  { x: 1.44, color: '#4F8F54', offColor: '#2B4C2D', emissive: '#3C7C42' }, // muted green
  { x: 1.76, color: '#B33A3A', offColor: '#592323', emissive: '#9E2B2B' }, // deep red
];

export function StatusLedArray({ hoveredId, selectedId, onHover, onSelect }) {
  const anchor = COMPONENT_ANCHORS.leds;

  return (
    <InteractivePart
      id="leds"
      anchorPos={anchor.center}
      hudOffset={anchor.hudOffset}
      hoveredId={hoveredId}
      selectedId={selectedId}
      onHover={onHover}
      onSelect={onSelect}
    >
      {LED_SPECS.map((led, idx) => (
        <group key={idx} position={[led.x, BOARD_HALF_H, 1.20]}>
          {/* Realistic 5mm domed LED epoxy shell (always lit, soft realistic emissive) */}
          <mesh position={[0, 0.05, 0]} geometry={SHARED_GEO.ledDome} castShadow>
            <meshStandardMaterial
              color={led.color}
              emissive={led.emissive}
              emissiveIntensity={1.15}
              roughness={0.22}
              metalness={0.05}
              transparent
              opacity={0.94}
            />
          </mesh>

          {/* Two tinned legs + solder cones */}
          {[-0.036, 0.036].map((lx, lIdx) => (
            <group key={lIdx} position={[lx, 0, 0]}>
              <mesh position={[0, 0.03, 0]} material={SHARED_MAT.tinnedLead}>
                <cylinderGeometry args={[0.01, 0.01, 0.06, 8]} />
              </mesh>
              <mesh geometry={SHARED_GEO.solderCone} material={SHARED_MAT.solder} position={[0, 0.002, 0]} />
            </group>
          ))}

          {/* Paired current-limiting resistor behind each LED */}
          <group position={[0, 0, -0.32]} rotation={[0, Math.PI / 2, 0]}>
            <mesh position={[0, 0.055, 0]} scale={[0.72, 0.72, 0.72]} geometry={SHARED_GEO.resistorBody} material={SHARED_MAT.ceramicTan} castShadow />
            <mesh position={[0, 0.055, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.033, 0.033, 0.022, 12]} />
              <meshStandardMaterial color="#7A2E3A" roughness={0.62} />
            </mesh>
            {[-0.17, 0.17].map((rx, rIdx) => (
              <mesh key={rIdx} geometry={SHARED_GEO.solderCone} material={SHARED_MAT.solder} position={[rx, 0.002, 0]} />
            ))}
          </group>
        </group>
      ))}

      {/* Subtle warm ambient graze on board from always-on LEDs */}
      <pointLight
        position={[1.44, BOARD_HALF_H + 0.25, 1.20]}
        color="#E5A24C"
        intensity={0.35}
        distance={1.3}
        decay={1.4}
      />
    </InteractivePart>
  );
}

/**
 * 8. J1: Dual-Row Gold Pin Header & Removable Burgundy Jumper Shunt Cap
 */
export function PinHeaderModule({ hoveredId, selectedId, onHover, onSelect }) {
  const shuntRef = useRef();
  const anchor = COMPONENT_ANCHORS.j1;
  const isHovered = hoveredId === 'j1';
  const isSelected = selectedId === 'j1';

  useFrame((_, delta) => {
    if (!shuntRef.current) return;
    const targetY = isSelected ? 0.20 : isHovered ? 0.17 : 0.145;
    shuntRef.current.position.y = THREE.MathUtils.lerp(
      shuntRef.current.position.y,
      targetY,
      1 - Math.exp(-12 * delta)
    );
  });

  const rows = 5;
  const rowStep = 0.22;
  const rowStart = -((rows - 1) * rowStep) / 2;

  return (
    <InteractivePart
      id="j1"
      anchorPos={anchor.center}
      hudOffset={anchor.hudOffset}
      hoveredId={hoveredId}
      selectedId={selectedId}
      onHover={onHover}
      onSelect={onSelect}
    >
      <group position={[2.68, BOARD_HALF_H, 0.74]}>
        {/* Dual-row matte black plastic carrier */}
        <mesh position={[0, 0.055, 0]} material={SHARED_MAT.darkPlastic} castShadow receiveShadow>
          <boxGeometry args={[0.32, 0.085, 1.14]} />
        </mesh>

        {/* 10 Gold-plated square header pins + solder cones */}
        {Array.from({ length: rows }).map((_, rIdx) => {
          const pz = rowStart + rIdx * rowStep;
          return [-0.075, 0.075].map((px, cIdx) => (
            <group key={`${rIdx}-${cIdx}`} position={[px, 0, pz]}>
              <mesh position={[0, 0.13, 0]} geometry={SHARED_GEO.goldPin} material={SHARED_MAT.goldPin} castShadow />
              <mesh geometry={SHARED_GEO.solderCone} material={SHARED_MAT.solder} position={[0, 0.002, 0]} />
            </group>
          ));
        })}

        {/* Removable burgundy plastic jumper shunt cap bridging first pin pair */}
        <mesh ref={shuntRef} position={[0, 0.145, rowStart]} castShadow>
          <boxGeometry args={[0.24, 0.115, 0.11]} />
          <meshStandardMaterial color="#7A2E3A" roughness={0.48} metalness={0.08} />
        </mesh>
      </group>
    </InteractivePart>
  );
}
