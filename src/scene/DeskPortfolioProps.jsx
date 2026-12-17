import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { COMPONENT_META } from '../data/portfolioData';
import { WORKBENCH_LAYOUT } from '../data/workbenchLayout';
import { SHARED_MAT } from './sharedGeometries';
import { soundEngine } from '../utils/soundEngine';
import {
  createOpenNotebookTextures,
  createStickyNoteTexture,
  createCorkTexture,
} from './textures';

/**
 * Shared hover/click wrapper for grounded portfolio-linked desk items (y = 0)
 */
function DeskInteractive({
  id,
  hudPos = [0, 0.85, 0],
  hoveredId,
  selectedId,
  onHover,
  onSelect,
  onClickExtra,
  children,
}) {
  const isHovered = hoveredId === id;
  const label = COMPONENT_META[id]?.hudTag || id.toUpperCase();

  return (
    <group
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
        if (onClickExtra) onClickExtra();
        onSelect(id);
      }}
    >
      {children}
      {isHovered && !selectedId && (
        <Html position={hudPos} center distanceFactor={10} style={{ pointerEvents: 'none' }}>
          <div className="pointer-events-none whitespace-nowrap rounded border border-[#D4A359]/65 bg-[#1B1E21]/92 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wider text-[#F5F1E8] shadow-lg backdrop-blur-sm">
            {label}
          </div>
        </Html>
      )}
    </group>
  );
}

/**
 * 1. Open Spiral-Bound Engineering Notebook + Pen (Front-Left, grounded y = 0) -> Clubs
 */
export function EngineeringNotebookProp({ hoveredId, selectedId, onHover, onSelect }) {
  const { leftMap, rightMap } = useMemo(() => createOpenNotebookTextures(), []);
  const pageLiftRef = useRef();
  const isHovered = hoveredId === 'clubs';
  const isSelected = selectedId === 'clubs';
  const { pos, rotY } = WORKBENCH_LAYOUT.clubs;

  useFrame((_, delta) => {
    if (!pageLiftRef.current) return;
    const targetRotZ = isHovered || isSelected ? 0.06 : 0.015;
    pageLiftRef.current.rotation.z = THREE.MathUtils.lerp(
      pageLiftRef.current.rotation.z,
      targetRotZ,
      1 - Math.exp(-10 * delta)
    );
  });

  return (
    <group position={pos} rotation={[0, rotY, 0]} scale={0.76}>
      <DeskInteractive
        id="clubs"
        hudPos={[0, 0.72, 0]}
        hoveredId={hoveredId}
        selectedId={selectedId}
        onHover={onHover}
        onSelect={onSelect}
      >
        <mesh position={[0, 0.028, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.95, 0.055, 2.04]} />
          <meshStandardMaterial color="#24272B" roughness={0.75} />
        </mesh>
        <mesh position={[-0.72, 0.075, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.38, 0.05, 1.94]} />
          <meshStandardMaterial color="#EAE3D3" roughness={0.85} />
        </mesh>
        <mesh position={[-0.72, 0.102, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[1.35, 1.91]} />
          <meshStandardMaterial map={leftMap} roughness={0.88} />
        </mesh>
        <mesh position={[0.72, 0.075, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.38, 0.05, 1.94]} />
          <meshStandardMaterial color="#EAE3D3" roughness={0.85} />
        </mesh>
        <group ref={pageLiftRef} position={[0.04, 0.103, 0]}>
          <mesh position={[0.68, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[1.35, 1.91]} />
            <meshStandardMaterial map={rightMap} roughness={0.88} />
          </mesh>
        </group>

        {Array.from({ length: 12 }).map((_, idx) => (
          <mesh
            key={idx}
            position={[0, 0.105, -0.85 + idx * 0.155]}
            rotation={[0, 0, Math.PI / 2]}
            material={SHARED_MAT.brushedSteel}
          >
            <torusGeometry args={[0.052, 0.011, 6, 12]} />
          </mesh>
        ))}

        <group position={[0.88, 0.145, 0.24]} rotation={[0, 0.38, Math.PI / 2]}>
          <mesh material={SHARED_MAT.aluminum} castShadow>
            <cylinderGeometry args={[0.034, 0.036, 1.38, 12]} />
          </mesh>
          <mesh position={[0, 0.78, 0]} material={SHARED_MAT.brass} castShadow>
            <cylinderGeometry args={[0.008, 0.034, 0.20, 12]} />
          </mesh>
          <mesh position={[0.04, -0.34, 0]} material={SHARED_MAT.brass}>
            <boxGeometry args={[0.012, 0.42, 0.018]} />
          </mesh>
        </group>
      </DeskInteractive>
    </group>
  );
}

function createCurledNoteGeometry(w = 0.62, h = 0.62, curlAmount = 0.065) {
  const geo = new THREE.PlaneGeometry(w, h, 1, 10);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = Math.max(0, (h / 2 - y) / h);
    pos.setZ(i, Math.pow(t, 2.2) * curlAmount);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * 2. Sticky Notes Cluster (Front-Right Desk + Oscilloscope Bezel) -> Social Service
 */
export function StickyNotesClusterProp({ hoveredId, selectedId, onHover, onSelect }) {
  const noteGeo = useMemo(() => createCurledNoteGeometry(0.60, 0.60, 0.06), []);
  const note1Tex = useMemo(
    () =>
      createStickyNoteTexture('#E3C76E', 'STEM OUTREACH', [
        'School circuit',
        'demos & solar',
        'lab safety!',
      ]),
    []
  );
  const note2Tex = useMemo(
    () =>
      createStickyNoteTexture('#9DB391', 'COMMUNITY', [
        'Campus & NSS',
        'drives + e-waste',
        'awareness',
      ]),
    []
  );
  const note3Tex = useMemo(
    () =>
      createStickyNoteTexture('#D4846A', 'PEER MENTOR', [
        '1st-yr lab help',
        'LTspice + CLI',
        'study circle',
      ]),
    []
  );

  const { pos } = WORKBENCH_LAYOUT.social;
  const scopeCfg = WORKBENCH_LAYOUT.oscilloscope;

  return (
    <DeskInteractive
      id="social"
      hudPos={[pos[0] + 0.15, 0.65, pos[2]]}
      hoveredId={hoveredId}
      selectedId={selectedId}
      onHover={onHover}
      onSelect={onSelect}
    >
      {/* Note 1: Pinned cleanly to Oscilloscope upper-right front bezel */}
      <group position={scopeCfg.pos} rotation={[0, scopeCfg.rotY, 0]} scale={0.78}>
        <group position={[0.92, 1.44, 0.895]} rotation={[-0.04, 0, -0.06]}>
          <mesh geometry={noteGeo} castShadow>
            <meshStandardMaterial map={note1Tex} roughness={0.86} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0.23, 0.02]} rotation={[Math.PI / 2, 0, 0]} material={SHARED_MAT.brass}>
            <cylinderGeometry args={[0.026, 0.022, 0.032, 12]} />
          </mesh>
        </group>
      </group>

      {/* Notes 2 & 3: Grounded on front-right desk corner near Mug */}
      <group position={[pos[0] - 0.18, 0.006, pos[2] + 0.05]} rotation={[-Math.PI / 2, 0, 0.14]}>
        <mesh geometry={noteGeo} castShadow receiveShadow>
          <meshStandardMaterial map={note2Tex} roughness={0.88} side={THREE.DoubleSide} />
        </mesh>
      </group>
      <group position={[pos[0] + 0.44, 0.012, pos[2] - 0.12]} rotation={[-Math.PI / 2, 0, -0.18]}>
        <mesh geometry={noteGeo} castShadow receiveShadow>
          <meshStandardMaterial map={note3Tex} roughness={0.88} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </DeskInteractive>
  );
}

/**
 * 3. Ceramic Coffee Mug + Cork Coaster + Steam (Front-Right, grounded y = 0) -> Sports
 */
export function CoffeeMugProp({ hoveredId, selectedId, onHover, onSelect }) {
  const corkTex = useMemo(() => createCorkTexture(), []);
  const mugRef = useRef();
  const steamRefs = useRef([]);
  const tiltPulseRef = useRef(0);
  const { pos } = WORKBENCH_LAYOUT.sports;

  const handleGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.36, 0.56, 0),
      new THREE.Vector3(0.58, 0.56, 0),
      new THREE.Vector3(0.62, 0.38, 0),
      new THREE.Vector3(0.56, 0.20, 0),
      new THREE.Vector3(0.36, 0.19, 0),
    ]);
    return new THREE.TubeGeometry(curve, 18, 0.048, 10, false);
  }, []);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (mugRef.current) {
      if (tiltPulseRef.current > 0) {
        tiltPulseRef.current = Math.max(0, tiltPulseRef.current - delta);
      }
      const targetTilt = tiltPulseRef.current > 0 ? 0.14 : 0;
      mugRef.current.rotation.z = THREE.MathUtils.lerp(
        mugRef.current.rotation.z,
        targetTilt,
        1 - Math.exp(-8 * delta)
      );
    }

    steamRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const cycle = (t * 0.35 + i * 0.22) % 1;
      mesh.position.y = 0.78 + cycle * 0.95;
      mesh.position.x = Math.sin(t * 1.4 + i * 1.9) * 0.08 * cycle;
      mesh.position.z = Math.cos(t * 1.1 + i * 1.5) * 0.06 * cycle;
      const s = 0.65 + cycle * 1.35;
      mesh.scale.set(s, s * 0.85, s);
      if (mesh.material) {
        mesh.material.opacity = Math.sin(cycle * Math.PI) * 0.24;
      }
    });
  });

  return (
    <group position={pos} scale={0.82}>
      <DeskInteractive
        id="sports"
        hudPos={[-0.35, 1.25, 0]}
        hoveredId={hoveredId}
        selectedId={selectedId}
        onHover={onHover}
        onSelect={onSelect}
        onClickExtra={() => {
          tiltPulseRef.current = 0.45;
          soundEngine.playToolSnap('snap');
        }}
      >
        <mesh position={[0, 0.025, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.56, 0.57, 0.05, 22]} />
          <meshStandardMaterial map={corkTex} roughness={0.92} />
        </mesh>

        <group ref={mugRef} position={[0, 0.05, 0]} rotation={[0, -0.45, 0]}>
          <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.39, 0.35, 0.76, 22, 1, true]} />
            <meshStandardMaterial color="#7A2E3A" roughness={0.32} metalness={0.05} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0.02, 0]} castShadow>
            <cylinderGeometry args={[0.35, 0.35, 0.04, 22]} />
            <meshStandardMaterial color="#7A2E3A" roughness={0.34} />
          </mesh>
          <mesh position={[0, 0.76, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.375, 0.024, 10, 22]} />
            <meshStandardMaterial color="#DFD6C7" roughness={0.38} />
          </mesh>
          <mesh position={[0, 0.42, 0]}>
            <cylinderGeometry args={[0.355, 0.32, 0.66, 20, 1, true]} />
            <meshStandardMaterial color="#DCD4C6" roughness={0.35} side={THREE.BackSide} />
          </mesh>
          <mesh position={[0, 0.64, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.34, 20]} />
            <meshStandardMaterial color="#2C1A11" roughness={0.14} metalness={0.08} />
          </mesh>
          <mesh geometry={handleGeo} castShadow>
            <meshStandardMaterial color="#7A2E3A" roughness={0.32} metalness={0.05} />
          </mesh>
        </group>

        {[0, 1, 2, 3, 4].map((idx) => (
          <mesh key={idx} ref={(el) => (steamRefs.current[idx] = el)} position={[0, 0.85, 0]}>
            <sphereGeometry args={[0.09, 10, 10]} />
            <meshStandardMaterial color="#EDEAE2" transparent opacity={0.18} roughness={1} depthWrite={false} />
          </mesh>
        ))}
      </DeskInteractive>
    </group>
  );
}

/**
 * 4. Clear-Lid Component Organizer Box (Mid-Right, grounded y = 0) -> Physical Hardware Toolkit
 */
export function OrganizerBoxProp({ hoveredId, selectedId, onHover, onSelect }) {
  const lidRef = useRef();
  const [manualOpen, setManualOpen] = useState(false);
  const isOpen = selectedId === 'toolkit' || manualOpen;
  const { pos, rotY } = WORKBENCH_LAYOUT.toolkit;

  useFrame((_, delta) => {
    if (!lidRef.current) return;
    const targetRotZ = isOpen ? -1.42 : 0;
    lidRef.current.rotation.z = THREE.MathUtils.lerp(
      lidRef.current.rotation.z,
      targetRotZ,
      1 - Math.exp(-9 * delta)
    );
  });

  const trayItems = useMemo(() => {
    const items = [];
    const colsX = [-0.52, 0.0, 0.52];
    const rowsZ = [-0.88, -0.30, 0.30, 0.88];
    const colors = [
      '#DFC59B', '#B8523A', '#C9963B',
      '#2F5D73', '#D98A2B', '#4F8F54',
      '#B33A3A', '#232528', '#CFA34E',
      '#3B5946', '#7A2E3A', '#C27D48',
    ];
    let idx = 0;
    rowsZ.forEach((rz) => {
      colsX.forEach((cx) => {
        items.push({ cx, rz, c: colors[idx % colors.length], kind: idx % 4, key: idx });
        idx++;
      });
    });
    return items;
  }, []);

  return (
    <group position={pos} rotation={[0, rotY, 0]} scale={0.74}>
      <DeskInteractive
        id="toolkit"
        hudPos={[0, 0.88, 0]}
        hoveredId={hoveredId}
        selectedId={selectedId}
        onHover={onHover}
        onSelect={onSelect}
        onClickExtra={() => {
          soundEngine.playSwitchClick();
          setManualOpen((prev) => (selectedId === 'toolkit' ? !prev : true));
        }}
      >
        <mesh position={[0, 0.03, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.82, 0.06, 2.48]} />
          <meshStandardMaterial color="#272B30" roughness={0.72} />
        </mesh>
        <mesh position={[-0.88, 0.19, 0]} castShadow>
          <boxGeometry args={[0.06, 0.30, 2.48]} />
          <meshStandardMaterial color="#2C3036" roughness={0.68} />
        </mesh>
        <mesh position={[0.88, 0.19, 0]} castShadow>
          <boxGeometry args={[0.06, 0.30, 2.48]} />
          <meshStandardMaterial color="#2C3036" roughness={0.68} />
        </mesh>
        <mesh position={[0, 0.19, -1.21]} castShadow>
          <boxGeometry args={[1.82, 0.30, 0.06]} />
          <meshStandardMaterial color="#2C3036" roughness={0.68} />
        </mesh>
        <mesh position={[0, 0.19, 1.21]} castShadow>
          <boxGeometry args={[1.82, 0.30, 0.06]} />
          <meshStandardMaterial color="#2C3036" roughness={0.68} />
        </mesh>

        {[-0.28, 0.28].map((dx, i) => (
          <mesh key={`v-${i}`} position={[dx, 0.16, 0]}>
            <boxGeometry args={[0.03, 0.24, 2.38]} />
            <meshStandardMaterial color="#383D44" roughness={0.65} />
          </mesh>
        ))}
        {[-0.59, 0.0, 0.59].map((dz, i) => (
          <mesh key={`h-${i}`} position={[0, 0.16, dz]}>
            <boxGeometry args={[1.72, 0.24, 0.03]} />
            <meshStandardMaterial color="#383D44" roughness={0.65} />
          </mesh>
        ))}

        {trayItems.map(({ cx, rz, c, kind, key }) => (
          <group key={key} position={[cx, 0.09, rz]}>
            {kind === 0 && (
              <>
                <mesh position={[-0.09, 0.02, -0.08]} rotation={[0, 0.3, Math.PI / 2]}>
                  <cylinderGeometry args={[0.025, 0.025, 0.18, 12]} />
                  <meshStandardMaterial color="#DFC59B" roughness={0.6} />
                </mesh>
                <mesh position={[0.08, 0.02, 0.08]} rotation={[0, -0.4, Math.PI / 2]}>
                  <cylinderGeometry args={[0.025, 0.025, 0.18, 12]} />
                  <meshStandardMaterial color="#DFC59B" roughness={0.6} />
                </mesh>
              </>
            )}
            {kind === 1 && (
              <>
                <mesh position={[-0.08, 0.04, 0]}>
                  <sphereGeometry args={[0.055, 12, 12]} />
                  <meshStandardMaterial color={c} roughness={0.25} />
                </mesh>
                <mesh position={[0.08, 0.04, 0.07]}>
                  <sphereGeometry args={[0.055, 12, 12]} />
                  <meshStandardMaterial color="#D98A2B" roughness={0.25} />
                </mesh>
              </>
            )}
            {kind === 2 && (
              <>
                <mesh position={[-0.08, 0.05, -0.05]}>
                  <cylinderGeometry args={[0.055, 0.055, 0.11, 14]} />
                  <meshStandardMaterial color="#2F5D73" roughness={0.45} />
                </mesh>
                <mesh position={[0.09, 0.05, 0.06]}>
                  <cylinderGeometry args={[0.05, 0.05, 0.10, 14]} />
                  <meshStandardMaterial color="#2F5D73" roughness={0.45} />
                </mesh>
              </>
            )}
            {kind === 3 && (
              <>
                <mesh position={[0, 0.03, 0]}>
                  <boxGeometry args={[0.24, 0.055, 0.16]} />
                  <meshStandardMaterial color="#1F2124" roughness={0.55} />
                </mesh>
                <mesh position={[0.06, 0.03, 0.16]}>
                  <boxGeometry args={[0.14, 0.045, 0.14]} />
                  <meshStandardMaterial color="#25282C" roughness={0.55} />
                </mesh>
              </>
            )}
          </group>
        ))}

        {[-0.65, 0.65].map((lz, i) => (
          <mesh key={i} position={[-0.92, 0.28, lz]} castShadow>
            <boxGeometry args={[0.045, 0.12, 0.22]} />
            <meshStandardMaterial color="#C9963B" roughness={0.55} />
          </mesh>
        ))}

        <group ref={lidRef} position={[0.90, 0.34, 0]}>
          <group position={[-0.90, 0, 0]}>
            <mesh position={[0, 0.015, 0]} castShadow>
              <boxGeometry args={[1.80, 0.025, 2.46]} />
              <meshStandardMaterial color="#DDE5E6" transparent opacity={0.35} roughness={0.18} metalness={0.06} depthWrite={false} />
            </mesh>
            <mesh position={[0, 0.02, -1.20]}>
              <boxGeometry args={[1.82, 0.04, 0.06]} />
              <meshStandardMaterial color="#373C42" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.02, 1.20]}>
              <boxGeometry args={[1.82, 0.04, 0.06]} />
              <meshStandardMaterial color="#373C42" roughness={0.6} />
            </mesh>
            <mesh position={[-0.88, 0.02, 0]}>
              <boxGeometry args={[0.06, 0.04, 2.46]} />
              <meshStandardMaterial color="#373C42" roughness={0.6} />
            </mesh>
            <mesh position={[0.88, 0.02, 0]}>
              <boxGeometry args={[0.06, 0.04, 2.46]} />
              <meshStandardMaterial color="#373C42" roughness={0.6} />
            </mesh>
          </group>
        </group>
      </DeskInteractive>
    </group>
  );
}
