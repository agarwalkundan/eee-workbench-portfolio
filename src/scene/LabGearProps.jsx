import { useMemo, useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import {
  COMPONENT_META,
  SKILL_CATEGORIES,
  OSCILLOSCOPE_MODES,
  PSU_VOLTAGES,
  DMM_MODES,
} from '../data/portfolioData';
import { WORKBENCH_LAYOUT } from '../data/workbenchLayout';
import { SHARED_MAT } from './sharedGeometries';
import { soundEngine } from '../utils/soundEngine';
import {
  createOscilloscopeScreenController,
  createPsuDisplayController,
  createBreadboardTexture,
  createMultimeterScreenController,
  createCaliperScaleTexture,
  createCaliperLcdController,
} from './textures';

function ToolHoverTag({ label, pos = [0, 1.0, 0], visible }) {
  if (!visible) return null;
  return (
    <Html position={pos} center distanceFactor={10} style={{ pointerEvents: 'none' }}>
      <div className="pointer-events-none whitespace-nowrap rounded border border-[#C9963B]/65 bg-[#1B1E21]/92 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wider text-[#F5F1E8] shadow-lg backdrop-blur-sm">
        {label}
      </div>
    </Html>
  );
}

/**
 * 5. Benchtop Digital Oscilloscope (Back-Left, grounded y = 0, always ON)
 */
export function OscilloscopeProp({ scopeModeIdx, onCycleScope, selectedId }) {
  const screenCtrl = useMemo(() => createOscilloscopeScreenController(), []);
  const [hovered, setHovered] = useState(false);
  const phaseRef = useRef(0);
  const accumRef = useRef(0);
  const { pos, rotY } = WORKBENCH_LAYOUT.oscilloscope;
  const modeObj = OSCILLOSCOPE_MODES[scopeModeIdx] || OSCILLOSCOPE_MODES[0];

  const coaxGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.55, 0.28, 0.94),
      new THREE.Vector3(0.65, 0.10, 1.38),
      new THREE.Vector3(0.22, 0.03, 1.68),
      new THREE.Vector3(-0.25, 0.02, 1.48),
    ]);
    return new THREE.TubeGeometry(curve, 22, 0.022, 8, false);
  }, []);

  useEffect(() => {
    screenCtrl.update(modeObj, phaseRef.current);
  }, [modeObj, screenCtrl]);

  useFrame((_, delta) => {
    phaseRef.current += delta * 0.85;
    accumRef.current += delta;
    if (accumRef.current >= 0.065) {
      accumRef.current = 0;
      screenCtrl.update(modeObj, phaseRef.current);
    }
  });

  return (
    <group
      position={pos}
      rotation={[0, rotY, 0]}
      scale={0.78}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        setHovered(true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'auto';
        setHovered(false);
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.delta > 6) return;
        const nextMode = OSCILLOSCOPE_MODES[(scopeModeIdx + 1) % OSCILLOSCOPE_MODES.length];
        soundEngine.playScopePulse(nextMode.id);
        onCycleScope();
      }}
    >
      <mesh position={[0, 0.84, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.86, 1.62, 1.72]} />
        <meshStandardMaterial color="#CFC8BA" roughness={0.62} metalness={0.08} />
      </mesh>
      {[-1.15, 1.15].map((fx, i) => (
        <mesh key={i} position={[fx, 0.03, 0.65]} material={SHARED_MAT.matteRubber}>
          <boxGeometry args={[0.26, 0.06, 0.22]} />
        </mesh>
      ))}
      <mesh position={[0, 1.71, -0.10]} material={SHARED_MAT.darkPlastic} castShadow>
        <boxGeometry args={[1.65, 0.08, 0.14]} />
      </mesh>
      <mesh position={[0, 0.84, 0.85]} castShadow>
        <boxGeometry args={[2.68, 1.44, 0.06]} />
        <meshStandardMaterial color="#42474D" roughness={0.58} metalness={0.14} />
      </mesh>
      <mesh position={[-0.44, 0.89, 0.89]}>
        <planeGeometry args={[1.48, 0.98]} />
        <meshStandardMaterial
          map={screenCtrl.texture}
          roughness={0.28}
          emissive="#FFFFFF"
          emissiveMap={screenCtrl.texture}
          emissiveIntensity={1.15}
          toneMapped={false}
        />
      </mesh>
      {[
        { x: 0.66, y: 1.24, r: 0.14, color: '#C9963B' },
        { x: 1.06, y: 1.24, r: 0.11, color: '#2B2E33' },
        { x: 0.66, y: 0.84, r: 0.14, color: '#C9963B' },
        { x: 1.06, y: 0.84, r: 0.11, color: '#2B2E33' },
      ].map((knob, idx) => (
        <group key={idx} position={[knob.x, knob.y, 0.92]} rotation={[Math.PI / 2, 0, scopeModeIdx * 0.5]}>
          <mesh castShadow>
            <cylinderGeometry args={[knob.r, knob.r * 1.06, 0.13, 18]} />
            <meshStandardMaterial color="#25282C" roughness={0.5} metalness={0.25} />
          </mesh>
          <mesh position={[0, 0.07, 0]}>
            <cylinderGeometry args={[knob.r * 0.75, knob.r * 0.75, 0.02, 16]} />
            <meshStandardMaterial color={knob.color} roughness={0.45} />
          </mesh>
        </group>
      ))}
      {[-0.95, -0.62, -0.29, 0.04].map((bx, i) => (
        <mesh key={i} position={[bx, 0.28, 0.89]} castShadow>
          <boxGeometry args={[0.20, 0.09, 0.05]} />
          <meshStandardMaterial color={i === 0 ? '#B8523A' : '#858B92'} roughness={0.55} />
        </mesh>
      ))}
      {[0.55, 1.00].map((bx, i) => (
        <mesh key={i} position={[bx, 0.28, 0.92]} rotation={[Math.PI / 2, 0, 0]} material={SHARED_MAT.brushedSteel}>
          <cylinderGeometry args={[0.07, 0.07, 0.11, 14]} />
        </mesh>
      ))}
      <mesh geometry={coaxGeo} castShadow>
        <meshStandardMaterial color="#232528" roughness={0.72} />
      </mesh>
      <ToolHoverTag
        label={`SCOPE — ${modeObj.label} (${modeObj.freq})`}
        pos={[0, 2.02, 0.35]}
        visible={hovered && !selectedId}
      />
    </group>
  );
}

/**
 * 6. Benchtop DC Power Supply (Back-Center-Left, grounded y = 0, always ON)
 */
export function DcPowerSupplyProp({ psuIndex, onCyclePsu, selectedId }) {
  const displayCtrl = useMemo(() => createPsuDisplayController(), []);
  const vKnobRef = useRef();
  const [hovered, setHovered] = useState(false);
  const { pos, rotY } = WORKBENCH_LAYOUT.psu;
  const psuObj = PSU_VOLTAGES[psuIndex] || PSU_VOLTAGES[1];

  useEffect(() => {
    displayCtrl.update(psuObj);
  }, [psuObj, displayCtrl]);

  useFrame((_, delta) => {
    if (!vKnobRef.current) return;
    const targetRot = -0.6 + psuIndex * 0.65;
    vKnobRef.current.rotation.y = THREE.MathUtils.lerp(
      vKnobRef.current.rotation.y,
      targetRot,
      1 - Math.exp(-10 * delta)
    );
  });

  return (
    <group
      position={pos}
      rotation={[0, rotY, 0]}
      scale={0.78}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        setHovered(true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'auto';
        setHovered(false);
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.delta > 6) return;
        const nextIdx = (psuIndex + 1) % PSU_VOLTAGES.length;
        soundEngine.playPsuStep(PSU_VOLTAGES[nextIdx].volts);
        onCyclePsu();
      }}
    >
      <mesh position={[0, 0.64, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.42, 1.24, 1.68]} />
        <meshStandardMaterial color="#42474E" roughness={0.62} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.64, 0.83]}>
        <boxGeometry args={[2.24, 1.08, 0.05]} />
        <meshStandardMaterial color="#24272B" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.86, 0.865]}>
        <planeGeometry args={[1.92, 0.56]} />
        <meshStandardMaterial
          map={displayCtrl.texture}
          roughness={0.25}
          emissive="#FFFFFF"
          emissiveMap={displayCtrl.texture}
          emissiveIntensity={1.15}
          toneMapped={false}
        />
      </mesh>
      <group ref={vKnobRef} position={[-0.68, 0.34, 0.90]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh material={SHARED_MAT.aluminum} castShadow>
          <cylinderGeometry args={[0.13, 0.14, 0.14, 18]} />
        </mesh>
        <mesh position={[0, 0.072, -0.05]}>
          <boxGeometry args={[0.025, 0.015, 0.12]} />
          <meshStandardMaterial color="#232528" />
        </mesh>
      </group>
      <group position={[-0.22, 0.34, 0.90]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh material={SHARED_MAT.aluminum} castShadow>
          <cylinderGeometry args={[0.11, 0.12, 0.12, 18]} />
        </mesh>
      </group>
      {[
        { x: 0.32, color: '#B8423A' },
        { x: 0.62, color: '#47784C' },
        { x: 0.92, color: '#1F2124' },
      ].map((post, idx) => (
        <group key={idx} position={[post.x, 0.30, 0.90]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.075, 0.075, 0.12, 14]} />
            <meshStandardMaterial color={post.color} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.068, 0]} material={SHARED_MAT.brass}>
            <cylinderGeometry args={[0.036, 0.036, 0.03, 12]} />
          </mesh>
        </group>
      ))}
      <ToolHoverTag
        label={`BENCH PSU — ${psuObj.label}V (${psuObj.status})`}
        pos={[0, 1.56, 0.35]}
        visible={hovered && !selectedId}
      />
    </group>
  );
}

/**
 * 7. Soldering Station + Iron + Fume Extractor (Back-Right, grounded y = 0)
 */
export function SolderingStationAndFumeExtractor({ selectedId }) {
  const [ironHovered, setIronHovered] = useState(false);
  const [fanHovered, setFanHovered] = useState(false);
  const [ironHotLabel, setIronHotLabel] = useState(false);
  const [fanSpeedIdx, setFanSpeedIdx] = useState(1);

  const ironHeatRef = useRef(0);
  const tipMatRef = useRef();
  const fanRotorRef = useRef();
  const smokeRefs = useRef([]);

  const solderCfg = WORKBENCH_LAYOUT.solderStation;
  const fanCfg = WORKBENCH_LAYOUT.fumeExtractor;
  const fanLabels = ['OFF', 'LOW', 'HIGH'];
  const fanRads = [0, 6.5, 19.0];

  const coilGeo = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= 36; i++) {
      const u = i / 36;
      const ang = u * Math.PI * 8;
      const r = 0.14 + (1 - u) * 0.06;
      pts.push(new THREE.Vector3(Math.cos(ang) * r, 0.12 + u * 0.56, Math.sin(ang) * r - u * 0.18));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 42, 0.015, 8, false);
  }, []);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();

    if (ironHeatRef.current > 0) {
      ironHeatRef.current = Math.max(0, ironHeatRef.current - delta);
      if (ironHeatRef.current === 0 && ironHotLabel) {
        setIronHotLabel(false);
      }
    }
    const heatRemaining = ironHeatRef.current;

    if (tipMatRef.current) {
      const heatFactor = Math.min(1, heatRemaining / 1.5);
      tipMatRef.current.emissiveIntensity = heatFactor * (0.72 + Math.sin(t * 4) * 0.12);
    }

    smokeRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      if (heatRemaining <= 0.05) {
        mesh.visible = false;
        return;
      }
      mesh.visible = true;
      const life = (t * 0.45 + i * 0.16) % 1;
      const fanPull = fanSpeedIdx > 0 ? life * (fanSpeedIdx === 2 ? 0.85 : 0.42) : 0;
      mesh.position.set(
        0.16 + Math.sin(t * 2 + i) * 0.06 + fanPull,
        0.82 + life * 1.15,
        -0.30 + Math.cos(t * 1.7 + i) * 0.05
      );
      const s = 0.55 + life * 1.5;
      mesh.scale.set(s, s, s);
      if (mesh.material) {
        const fadeOut = Math.min(1, heatRemaining / 1.2);
        mesh.material.opacity = Math.sin(life * Math.PI) * 0.28 * fadeOut;
      }
    });

    if (fanRotorRef.current) {
      fanRotorRef.current.rotation.z -= delta * fanRads[fanSpeedIdx];
    }
  });

  return (
    <group>
      <group
        position={solderCfg.pos}
        rotation={[0, solderCfg.rotY, 0]}
        scale={0.82}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          setIronHovered(true);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'auto';
          setIronHovered(false);
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > 6) return;
          ironHeatRef.current = 6.5;
          setIronHotLabel(true);
          soundEngine.playSolderSizzle();
        }}
      >
        <mesh position={[-0.36, 0.26, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.92, 0.52, 1.05]} />
          <meshStandardMaterial color="#384B58" roughness={0.58} metalness={0.14} />
        </mesh>
        <mesh position={[-0.36, 0.26, 0.55]} rotation={[Math.PI / 2, 0, 0]} material={SHARED_MAT.darkPlastic} castShadow>
          <cylinderGeometry args={[0.14, 0.15, 0.08, 16]} />
        </mesh>
        <mesh position={[0.42, 0.05, 0.05]} castShadow receiveShadow>
          <boxGeometry args={[0.64, 0.10, 0.92]} />
          <meshStandardMaterial color="#25282C" roughness={0.68} />
        </mesh>
        <mesh position={[0.42, 0.12, 0.30]} material={SHARED_MAT.brass}>
          <cylinderGeometry args={[0.19, 0.17, 0.08, 16]} />
        </mesh>
        <mesh position={[0.42, 0.05, -0.12]} geometry={coilGeo} material={SHARED_MAT.brushedSteel} castShadow />

        <group position={[0.42, 0.44, -0.14]} rotation={[0.78, 0, 0]}>
          <mesh position={[0, -0.34, 0]} castShadow>
            <cylinderGeometry args={[0.068, 0.062, 0.68, 14]} />
            <meshStandardMaterial color="#2F5D73" roughness={0.65} />
          </mesh>
          <mesh position={[0, 0.16, 0]} material={SHARED_MAT.brushedSteel} castShadow>
            <cylinderGeometry args={[0.032, 0.038, 0.38, 12]} />
          </mesh>
          <mesh position={[0, 0.42, 0]} castShadow>
            <cylinderGeometry args={[0.006, 0.028, 0.16, 12]} />
            <meshStandardMaterial
              ref={tipMatRef}
              color="#B8C0C8"
              emissive="#D45B24"
              emissiveIntensity={0}
              metalness={0.85}
              roughness={0.28}
            />
          </mesh>
        </group>

        {[0, 1, 2, 3, 4, 5].map((idx) => (
          <mesh key={idx} ref={(el) => (smokeRefs.current[idx] = el)} visible={false}>
            <sphereGeometry args={[0.075, 10, 10]} />
            <meshStandardMaterial color="#F2EFEA" transparent opacity={0.25} roughness={1} depthWrite={false} />
          </mesh>
        ))}

        <ToolHoverTag
          label={ironHotLabel ? 'SOLDERING IRON — HOT (350°C)' : 'SOLDERING IRON — CLICK TO HEAT'}
          pos={[0.1, 1.35, 0]}
          visible={ironHovered && !selectedId}
        />
      </group>

      {/* Matte-Black Desktop Fume Extractor Fan */}
      <group
        position={fanCfg.pos}
        rotation={[0, fanCfg.rotY, 0]}
        scale={0.82}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          setFanHovered(true);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'auto';
          setFanHovered(false);
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > 6) return;
          const nextIdx = (fanSpeedIdx + 1) % 3;
          setFanSpeedIdx(nextIdx);
          soundEngine.playSwitchClick();
          soundEngine.setFanLevel(nextIdx);
        }}
      >
        <mesh position={[0, 0.04, 0]} material={SHARED_MAT.darkPlastic} castShadow receiveShadow>
          <boxGeometry args={[1.18, 0.08, 0.72]} />
        </mesh>
        <group position={[0, 0.72, 0]} rotation={[-0.14, 0, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.18, 1.18, 0.48]} />
            <meshStandardMaterial color="#1F2226" roughness={0.68} metalness={0.12} />
          </mesh>
          <mesh position={[0, 0, 0.16]}>
            <cylinderGeometry args={[0.46, 0.46, 0.05, 20]} />
            <meshStandardMaterial color="#131517" roughness={0.95} />
          </mesh>
          <group ref={fanRotorRef} position={[0, 0, 0.21]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={SHARED_MAT.darkPlastic}>
              <cylinderGeometry args={[0.13, 0.13, 0.08, 14]} />
            </mesh>
            {Array.from({ length: 7 }).map((_, idx) => {
              const ang = (idx / 7) * Math.PI * 2;
              return (
                <group key={idx} rotation={[0, 0, ang]}>
                  <mesh position={[0.26, 0, 0]} rotation={[0.45, 0, 0]}>
                    <boxGeometry args={[0.28, 0.09, 0.015]} />
                    <meshStandardMaterial color="#373B42" roughness={0.55} />
                  </mesh>
                </group>
              );
            })}
          </group>
          {[-0.36, -0.18, 0, 0.18, 0.36].map((ly, i) => (
            <mesh key={i} position={[0, ly, 0.25]} material={SHARED_MAT.darkPlastic}>
              <boxGeometry args={[1.04, 0.025, 0.03]} />
            </mesh>
          ))}
        </group>

        <ToolHoverTag
          label={`FUME EXTRACTOR — ${fanLabels[fanSpeedIdx]}`}
          pos={[0, 1.62, 0]}
          visible={fanHovered && !selectedId}
        />
      </group>
    </group>
  );
}

/**
 * 8. Mini 400-Point Solderless Breadboard with 555 Timer (Mid-Left, grounded y = 0)
 */
export function MiniBreadboardProp({ selectedId }) {
  const bbTex = useMemo(() => createBreadboardTexture(), []);
  const [hovered, setHovered] = useState(false);
  const [blinkMode, setBlinkMode] = useState(1);
  const ledMatRef = useRef();
  const { pos, rotY } = WORKBENCH_LAYOUT.breadboard;
  const blinkLabels = ['OFF', 'SLOW (1.2 Hz)', 'FAST (5.5 Hz)'];

  const wireGeos = useMemo(() => {
    const specs = [
      { p1: [-0.52, 0.12, -0.32], p2: [-0.22, 0.12, -0.08], h: 0.24, c: '#B8523A' },
      { p1: [0.05, 0.12, 0.08], p2: [0.46, 0.12, 0.08], h: 0.28, c: '#C9963B' },
      { p1: [-0.14, 0.12, 0.34], p2: [0.46, 0.12, 0.34], h: 0.22, c: '#5F6F42' },
    ];
    return specs.map((s) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(...s.p1),
        new THREE.Vector3((s.p1[0] + s.p2[0]) / 2, s.h, (s.p1[2] + s.p2[2]) / 2),
        new THREE.Vector3(...s.p2),
      ]);
      return { geo: new THREE.TubeGeometry(curve, 16, 0.014, 8, false), color: s.c };
    });
  }, []);

  useFrame(({ clock }) => {
    if (!ledMatRef.current) return;
    if (blinkMode === 0) {
      ledMatRef.current.emissiveIntensity = 0;
      return;
    }
    const freq = blinkMode === 1 ? 1.2 : 5.5;
    const on = Math.sin(clock.getElapsedTime() * Math.PI * 2 * freq) > 0;
    ledMatRef.current.emissiveIntensity = on ? 1.2 : 0.05;
  });

  return (
    <group
      position={pos}
      rotation={[0, rotY, 0]}
      scale={0.82}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        setHovered(true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'auto';
        setHovered(false);
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.delta > 6) return;
        soundEngine.playSwitchClick();
        setBlinkMode((prev) => (prev + 1) % 3);
      }}
    >
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.76, 0.12, 1.16]} />
        <meshStandardMaterial color="#EAE4D7" roughness={0.68} />
      </mesh>
      <mesh position={[0, 0.122, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1.72, 1.12]} />
        <meshStandardMaterial map={bbTex} roughness={0.7} />
      </mesh>
      <mesh position={[-0.08, 0.16, 0]} material={SHARED_MAT.darkPlastic} castShadow>
        <boxGeometry args={[0.26, 0.075, 0.22]} />
      </mesh>
      <mesh position={[-0.45, 0.19, 0.12]} castShadow>
        <cylinderGeometry args={[0.065, 0.065, 0.15, 14]} />
        <meshStandardMaterial color="#2F5D73" roughness={0.45} />
      </mesh>
      <mesh position={[0.50, 0.18, -0.10]} castShadow>
        <sphereGeometry args={[0.062, 14, 14]} />
        <meshStandardMaterial
          ref={ledMatRef}
          color={blinkMode === 0 ? '#5C2929' : '#D95338'}
          emissive="#CC4228"
          emissiveIntensity={1.0}
          roughness={0.22}
        />
      </mesh>
      {wireGeos.map((w, idx) => (
        <mesh key={idx} geometry={w.geo} castShadow>
          <meshStandardMaterial color={w.color} roughness={0.65} />
        </mesh>
      ))}
      <ToolHoverTag
        label={`555 BREADBOARD — ${blinkLabels[blinkMode]}`}
        pos={[0, 0.65, 0]}
        visible={hovered && !selectedId}
      />
    </group>
  );
}

/**
 * 9. Digital Multimeter (Mid-Left, grounded y = 0, always ON)
 */
export function DigitalMultimeterProp({
  hoveredId,
  selectedId,
  potIndex,
  relayClosed,
  dmmModeIdx,
  onCycleDmmMode,
}) {
  const screenCtrl = useMemo(() => createMultimeterScreenController(), []);
  const dialRef = useRef();
  const [dmmHovered, setDmmHovered] = useState(false);

  const { pos, rotY } = WORKBENCH_LAYOUT.multimeter;
  const activeId = hoveredId || selectedId;
  const activeManualMode = DMM_MODES[dmmModeIdx] || DMM_MODES[0];

  const reading = useMemo(() => {
    if (activeId && COMPONENT_META[activeId]?.meterReading) {
      if (activeId === 'skills') {
        const pot = SKILL_CATEGORIES[potIndex] || SKILL_CATEGORIES[0];
        return { value: pot.potReading, unit: 'kΩ', mode: 'OHM', sub: pot.potLabel, angle: 0.35 };
      }
      if (activeId === 'sw1') {
        return relayClosed
          ? { value: '0.02', unit: 'Ω', mode: 'CONT', sub: 'SW1 // CLOSED', beep: true, angle: 1.75 }
          : { value: 'OL', unit: 'MΩ', mode: 'CONT', sub: 'SW1 // OPEN', angle: 1.75 };
      }
      const r = COMPONENT_META[activeId].meterReading.poweredOn;
      const angle = r.mode === 'OHM' ? 0.35 : r.mode === 'CAP' ? 1.15 : r.mode === 'CONT' ? 1.75 : -0.65;
      return { ...r, angle };
    }
    return {
      value: activeManualMode.defaultVal,
      unit: activeManualMode.defaultUnit,
      mode: activeManualMode.id,
      sub: activeManualMode.sub,
      beep: activeManualMode.id === 'CONT',
      angle: activeManualMode.dialAngle,
    };
  }, [activeId, potIndex, relayClosed, activeManualMode]);

  useEffect(() => {
    screenCtrl.update(reading, true);
  }, [reading, screenCtrl]);

  useFrame((_, delta) => {
    if (!dialRef.current) return;
    dialRef.current.rotation.y = THREE.MathUtils.lerp(
      dialRef.current.rotation.y,
      reading.angle ?? -0.65,
      1 - Math.exp(-10 * delta)
    );
  });

  const { redCableGeo, blackCableGeo } = useMemo(() => {
    const redCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.30, 0.24, 0.78),
      new THREE.Vector3(0.45, 0.04, 1.05),
      new THREE.Vector3(0.70, 0.03, 1.25),
    ]);
    const blackCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.02, 0.24, 0.78),
      new THREE.Vector3(0.18, 0.04, 1.10),
      new THREE.Vector3(0.55, 0.03, 1.38),
    ]);
    return {
      redCableGeo: new THREE.TubeGeometry(redCurve, 18, 0.022, 8, false),
      blackCableGeo: new THREE.TubeGeometry(blackCurve, 18, 0.022, 8, false),
    };
  }, []);

  return (
    <group
      position={pos}
      rotation={[0, rotY, 0]}
      scale={0.78}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        setDmmHovered(true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'auto';
        setDmmHovered(false);
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.delta > 6) return;
        const nextIdx = (dmmModeIdx + 1) % DMM_MODES.length;
        if (DMM_MODES[nextIdx].id === 'CONT') {
          soundEngine.playContinuityBeep();
        } else {
          soundEngine.playDialClick();
        }
        onCycleDmmMode();
      }}
    >
      <group position={[0, 0.19, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.46, 0.38, 2.48]} />
          <meshStandardMaterial color="#C9963B" roughness={0.75} metalness={0.04} />
        </mesh>
        {[-0.74, 0.74].map((bx, i) =>
          [-0.85, 0, 0.85].map((bz, j) => (
            <mesh key={`${i}-${j}`} position={[bx, 0, bz]} castShadow>
              <boxGeometry args={[0.06, 0.32, 0.28]} />
              <meshStandardMaterial color="#B5832E" roughness={0.78} />
            </mesh>
          ))
        )}
        <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.26, 0.34, 2.26]} />
          <meshStandardMaterial color="#26292E" roughness={0.62} metalness={0.1} />
        </mesh>
        <mesh position={[0, 0.215, -0.64]} material={SHARED_MAT.darkPlastic}>
          <boxGeometry args={[1.04, 0.02, 0.68]} />
        </mesh>
        <mesh position={[0, 0.228, -0.64]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.94, 0.58]} />
          <meshStandardMaterial
            map={screenCtrl.texture}
            roughness={0.3}
            emissive="#8C997E"
            emissiveMap={screenCtrl.texture}
            emissiveIntensity={0.65}
          />
        </mesh>
        {[-0.32, 0, 0.32].map((bx, idx) => (
          <mesh key={idx} position={[bx, 0.225, -0.18]} castShadow>
            <boxGeometry args={[0.20, 0.035, 0.11]} />
            <meshStandardMaterial color={idx === 0 ? '#A63D40' : '#40454C'} roughness={0.55} />
          </mesh>
        ))}
        <group position={[0, 0.218, 0.32]}>
          <mesh>
            <cylinderGeometry args={[0.42, 0.42, 0.02, 24]} />
            <meshStandardMaterial color="#1C1E22" roughness={0.6} />
          </mesh>
          <group ref={dialRef} position={[0, 0.025, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.31, 0.33, 0.045, 22]} />
              <meshStandardMaterial color="#2D3137" roughness={0.5} metalness={0.15} />
            </mesh>
            <mesh position={[0, 0.032, 0]} castShadow>
              <boxGeometry args={[0.09, 0.045, 0.58]} />
              <meshStandardMaterial color="#373B42" roughness={0.48} />
            </mesh>
            <mesh position={[0, 0.056, -0.22]}>
              <boxGeometry args={[0.032, 0.008, 0.11]} />
              <meshStandardMaterial color="#EDE8DC" roughness={0.4} />
            </mesh>
          </group>
        </group>
        {[
          { x: -0.34, color: '#2E3238' },
          { x: 0.0, color: '#1F2225' },
          { x: 0.34, color: '#A63D40' },
        ].map((jack, idx) => (
          <group key={idx} position={[jack.x, 0.215, 0.94]}>
            <mesh>
              <cylinderGeometry args={[0.095, 0.095, 0.03, 16]} />
              <meshStandardMaterial color={jack.color} roughness={0.55} />
            </mesh>
            <mesh position={[0, 0.016, 0]} material={SHARED_MAT.brass}>
              <cylinderGeometry args={[0.045, 0.045, 0.015, 12]} />
            </mesh>
          </group>
        ))}
      </group>

      <mesh geometry={redCableGeo} castShadow>
        <meshStandardMaterial color="#9E383C" roughness={0.72} />
      </mesh>
      <mesh geometry={blackCableGeo} castShadow>
        <meshStandardMaterial color="#232528" roughness={0.72} />
      </mesh>

      {[
        { pos: [0.88, 0.05, 1.32], rotY: -0.32, color: '#9E383C' },
        { pos: [0.76, 0.05, 1.48], rotY: -0.24, color: '#232528' },
      ].map((probe, idx) => (
        <group key={idx} position={probe.pos} rotation={[0, probe.rotY, Math.PI / 2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.042, 0.048, 0.68, 14]} />
            <meshStandardMaterial color={probe.color} roughness={0.58} />
          </mesh>
          <mesh position={[0, 0.18, 0]} castShadow>
            <cylinderGeometry args={[0.078, 0.078, 0.04, 14]} />
            <meshStandardMaterial color={probe.color} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.56, 0]} material={SHARED_MAT.brushedSteel} castShadow>
            <cylinderGeometry args={[0.004, 0.014, 0.20, 10]} />
          </mesh>
        </group>
      ))}

      <ToolHoverTag
        label={`MULTIMETER — ${activeManualMode.label} (CLICK TO ROTATE)`}
        pos={[0, 0.78, -0.2]}
        visible={dmmHovered && !selectedId}
      />
    </group>
  );
}

/**
 * 10. Vernier Caliper, Wire Strippers & Silver Solder Spool (Mid/Front-Right, grounded y = 0)
 */
export function CaliperStrippersAndSpool({ selectedId }) {
  const scaleTex = useMemo(() => createCaliperScaleTexture(), []);
  const caliperLcd = useMemo(() => createCaliperLcdController(), []);

  const [caliperOpen, setCaliperOpen] = useState(false);
  const [caliperHovered, setCaliperHovered] = useState(false);
  const [stripperHovered, setStripperHovered] = useState(false);

  const stripperSnapRef = useRef(0);
  const sliderRef = useRef();
  const jawARef = useRef();
  const jawBRef = useRef();

  const calCfg = WORKBENCH_LAYOUT.caliper;
  const strCfg = WORKBENCH_LAYOUT.wireStrippers;
  const spoolCfg = WORKBENCH_LAYOUT.solderSpool;

  useEffect(() => {
    caliperLcd.update(caliperOpen ? '36.8' : '12.4');
  }, [caliperOpen, caliperLcd]);

  useFrame((_, delta) => {
    if (sliderRef.current) {
      const targetX = caliperOpen ? 0.35 : -0.45;
      sliderRef.current.position.x = THREE.MathUtils.lerp(
        sliderRef.current.position.x,
        targetX,
        1 - Math.exp(-10 * delta)
      );
    }

    if (stripperSnapRef.current > 0) {
      stripperSnapRef.current = Math.max(0, stripperSnapRef.current - delta);
    }
    const targetOpenAngle = stripperSnapRef.current > 0 ? 0.04 : 0.28;
    if (jawARef.current && jawBRef.current) {
      jawARef.current.rotation.y = THREE.MathUtils.lerp(
        jawARef.current.rotation.y,
        targetOpenAngle,
        1 - Math.exp(-16 * delta)
      );
      jawBRef.current.rotation.y = THREE.MathUtils.lerp(
        jawBRef.current.rotation.y,
        -targetOpenAngle,
        1 - Math.exp(-16 * delta)
      );
    }
  });

  const solderTailGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.38, 0.24, 0.24),
      new THREE.Vector3(-0.62, 0.12, 0.44),
      new THREE.Vector3(-0.85, 0.04, 0.32),
    ]);
    return new THREE.TubeGeometry(curve, 16, 0.013, 8, false);
  }, []);

  return (
    <group>
      {/* Brushed Stainless-Steel Digital Vernier Caliper */}
      <group
        position={calCfg.pos}
        rotation={[0, calCfg.rotY, 0]}
        scale={0.82}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          setCaliperHovered(true);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'auto';
          setCaliperHovered(false);
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > 6) return;
          soundEngine.playToolSnap('slide');
          setCaliperOpen((prev) => !prev);
        }}
      >
        <mesh position={[0, 0.02, 0]} material={SHARED_MAT.brushedSteel} castShadow receiveShadow>
          <boxGeometry args={[2.55, 0.035, 0.24]} />
        </mesh>
        <mesh position={[0, 0.039, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.50, 0.22]} />
          <meshStandardMaterial map={scaleTex} metalness={0.65} roughness={0.32} />
        </mesh>
        <mesh position={[-1.18, 0.02, 0.28]} material={SHARED_MAT.brushedSteel} castShadow>
          <boxGeometry args={[0.14, 0.035, 0.56]} />
        </mesh>
        <mesh position={[-1.20, 0.02, -0.22]} material={SHARED_MAT.brushedSteel} castShadow>
          <boxGeometry args={[0.10, 0.035, 0.28]} />
        </mesh>
        <group ref={sliderRef} position={[-0.45, 0.025, 0]}>
          <mesh position={[0, 0.01, 0.28]} material={SHARED_MAT.brushedSteel} castShadow>
            <boxGeometry args={[0.14, 0.036, 0.56]} />
          </mesh>
          <mesh position={[-0.02, 0.01, -0.22]} material={SHARED_MAT.brushedSteel} castShadow>
            <boxGeometry args={[0.10, 0.036, 0.28]} />
          </mesh>
          <mesh position={[0.26, 0.04, 0.02]} material={SHARED_MAT.darkPlastic} castShadow>
            <boxGeometry args={[0.68, 0.06, 0.36]} />
          </mesh>
          <mesh position={[0.26, 0.072, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.52, 0.24]} />
            <meshStandardMaterial map={caliperLcd.texture} roughness={0.3} />
          </mesh>
          <mesh position={[0.54, 0.02, 0.22]} rotation={[Math.PI / 2, 0, 0]} material={SHARED_MAT.brass}>
            <cylinderGeometry args={[0.065, 0.065, 0.04, 14]} />
          </mesh>
        </group>
        <ToolHoverTag
          label={`CALIPER — ${caliperOpen ? '36.8 mm (OPEN)' : '12.4 mm (CLOSED)'}`}
          pos={[0, 0.45, 0]}
          visible={caliperHovered && !selectedId}
        />
      </group>

      {/* Terracotta-Handled Wire Strippers */}
      <group
        position={strCfg.pos}
        rotation={[0, strCfg.rotY, 0]}
        scale={0.82}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          setStripperHovered(true);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'auto';
          setStripperHovered(false);
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > 6) return;
          soundEngine.playToolSnap('snap');
          stripperSnapRef.current = 0.32;
        }}
      >
        <mesh position={[0, 0.035, 0]} material={SHARED_MAT.brass} castShadow>
          <cylinderGeometry args={[0.055, 0.055, 0.065, 14]} />
        </mesh>
        <group ref={jawARef} rotation={[0, 0.28, 0]}>
          <mesh position={[-0.24, 0.025, 0.04]} material={SHARED_MAT.brushedSteel} castShadow>
            <boxGeometry args={[0.52, 0.035, 0.11]} />
          </mesh>
          <mesh position={[0.42, 0.025, 0.08]} rotation={[0, -0.14, 0]} castShadow>
            <boxGeometry args={[0.78, 0.065, 0.12]} />
            <meshStandardMaterial color="#B8523A" roughness={0.72} />
          </mesh>
        </group>
        <group ref={jawBRef} rotation={[0, -0.28, 0]}>
          <mesh position={[-0.24, 0.04, -0.04]} material={SHARED_MAT.brushedSteel} castShadow>
            <boxGeometry args={[0.52, 0.035, 0.11]} />
          </mesh>
          <mesh position={[0.42, 0.025, -0.08]} rotation={[0, 0.14, 0]} castShadow>
            <boxGeometry args={[0.78, 0.065, 0.12]} />
            <meshStandardMaterial color="#B8523A" roughness={0.72} />
          </mesh>
        </group>
        <ToolHoverTag
          label="WIRE STRIPPERS — CLICK TO SNAP"
          pos={[0, 0.45, 0]}
          visible={stripperHovered && !selectedId}
        />
      </group>

      {/* Coiled Spool of Silver Solder Wire */}
      <group position={spoolCfg.pos} scale={0.82}>
        <mesh position={[0, 0.04, 0]} material={SHARED_MAT.darkPlastic} castShadow receiveShadow>
          <cylinderGeometry args={[0.50, 0.50, 0.05, 22]} />
        </mesh>
        <mesh position={[0, 0.56, 0]} material={SHARED_MAT.darkPlastic} castShadow>
          <cylinderGeometry args={[0.50, 0.50, 0.05, 22]} />
        </mesh>
        <mesh position={[0, 0.588, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.18, 0.42, 20]} />
          <meshStandardMaterial color="#C9963B" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.30, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.50, 16]} />
          <meshStandardMaterial color="#181A1D" roughness={0.65} />
        </mesh>
        {Array.from({ length: 11 }).map((_, idx) => (
          <mesh key={idx} position={[0, 0.10 + idx * 0.04, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.38, 0.02, 8, 22]} />
            <meshStandardMaterial color="#C2C8D0" metalness={0.86} roughness={0.24} />
          </mesh>
        ))}
        <mesh geometry={solderTailGeo} castShadow>
          <meshStandardMaterial color="#C2C8D0" metalness={0.86} roughness={0.24} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * 11. Articulated Matte-Black Desk Lamp (Back-Right, grounded y = 0, always ON)
 */
export function DeskLampProp({ selectedId }) {
  const [hovered, setHovered] = useState(false);
  const { pos, rotY } = WORKBENCH_LAYOUT.lamp;

  return (
    <group
      position={pos}
      rotation={[0, rotY, 0]}
      scale={0.88}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        setHovered(true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'auto';
        setHovered(false);
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.delta > 6) return;
        soundEngine.playSwitchClick();
      }}
    >
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.68, 0.74, 0.16, 22]} />
        <meshStandardMaterial color="#1C1E21" roughness={0.55} metalness={0.28} />
      </mesh>
      <mesh position={[-0.36, 0.175, 0.26]} material={SHARED_MAT.brass}>
        <cylinderGeometry args={[0.055, 0.055, 0.035, 14]} />
      </mesh>
      <mesh position={[0, 0.24, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.14, 0.22, 16]} />
        <meshStandardMaterial color="#25282C" roughness={0.48} metalness={0.35} />
      </mesh>

      <group position={[0, 0.34, 0]} rotation={[-0.28, 0, 0]}>
        <mesh position={[-0.06, 0.80, 0]} castShadow>
          <boxGeometry args={[0.05, 1.64, 0.07]} />
          <meshStandardMaterial color="#1F2226" roughness={0.48} metalness={0.35} />
        </mesh>
        <mesh position={[0.06, 0.80, 0]} castShadow>
          <boxGeometry args={[0.05, 1.64, 0.07]} />
          <meshStandardMaterial color="#1F2226" roughness={0.48} metalness={0.35} />
        </mesh>

        <group position={[0, 1.62, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={SHARED_MAT.brass} castShadow>
            <cylinderGeometry args={[0.09, 0.09, 0.22, 14]} />
          </mesh>
          <group rotation={[1.36, 0, 0]}>
            <mesh position={[0, 0.78, 0]} castShadow>
              <boxGeometry args={[0.08, 1.56, 0.08]} />
              <meshStandardMaterial color="#1F2226" roughness={0.48} metalness={0.35} />
            </mesh>
            <group position={[0, 1.58, 0]} rotation={[-1.46, 0, 0]}>
              <mesh material={SHARED_MAT.brass}>
                <sphereGeometry args={[0.08, 12, 12]} />
              </mesh>
              <mesh position={[0, -0.14, 0]} castShadow>
                <cylinderGeometry args={[0.14, 0.22, 0.24, 20]} />
                <meshStandardMaterial color="#1D2024" roughness={0.46} metalness={0.35} />
              </mesh>
              <mesh position={[0, -0.42, 0]}>
                <cylinderGeometry args={[0.22, 0.62, 0.44, 22, 1, true]} />
                <meshStandardMaterial color="#1D2024" roughness={0.45} metalness={0.32} side={THREE.DoubleSide} />
              </mesh>
              <mesh position={[0, -0.42, 0]}>
                <cylinderGeometry args={[0.21, 0.59, 0.42, 20, 1, true]} />
                <meshStandardMaterial color="#EAE1CE" roughness={0.35} side={THREE.BackSide} />
              </mesh>
              <mesh position={[0, -0.38, 0]}>
                <sphereGeometry args={[0.15, 14, 14]} />
                <meshStandardMaterial
                  color="#FFF0D4"
                  emissive="#FFD394"
                  emissiveIntensity={1.8}
                  toneMapped={false}
                  roughness={0.2}
                />
              </mesh>
            </group>
          </group>
        </group>
      </group>

      <ToolHoverTag
        label="DESK LAMP — TUNGSTEN KEY LIGHT"
        pos={[0, 2.35, 0.45]}
        visible={hovered && !selectedId}
      />
    </group>
  );
}
