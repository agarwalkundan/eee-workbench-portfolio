import { useMemo, useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { WORKBENCH_LAYOUT } from '../../data/workbenchLayout';
import { createLaptopScreenController, createKeyboardTexture } from '../../scene/textures';
import { soundEngine } from '../../utils/soundEngine';

const BASE_LINUX_LINES = [
  'kundan@eee-lab:~/software-startup$ git status',
  'On branch main · working tree clean',
  'kundan@eee-lab:~/software-startup$ npm run build',
  '✓ bundle compiled (46ms)',
  'kundan@eee-lab:~/software-startup$ node api.js',
  '[OK] REST telemetry API :8080',
];

const BASE_PS_LINES = [
  'PS C:\\Users\\Kundan\\Startup> .\\deploy.ps1',
  'Checking worker nodes...',
  '[PASS] ingest-pipeline : OK',
  '[PASS] edge-auth       : OK',
  'HEALTH 100% · p95 14ms',
];

const BURST_LINUX = [
  'kundan@eee-lab:~/software-startup$ pytest -q',
  '✓ 24 passed in 0.62s',
  '[OK] telemetry worker heartbeat',
];

const BURST_PS = [
  'PS C:\\Users\\Kundan\\Startup> Get-Service',
  '[PASS] cloud-edge-sync : Running',
  'Deploy verified @ BLR-NODE',
];

/**
 * Large Engineering Laptop (~1.65x scale, Far-Left Edge) -> Software Startup
 * - Base deck: 3.1 x 0.12 x 2.1, matte charcoal aluminum (#25272A)
 * - Recessed keyboard grid, trackpad, side USB-C/HDMI recesses, warm power LED
 * - High-res 1024x640 split-screen Terminal + PowerShell display + subtle screen bounce light
 */
export default function EngineeringLaptop({
  hoveredId,
  selectedId,
  onHover,
  onSelect,
}) {
  const screenCtrl = useMemo(() => createLaptopScreenController(), []);
  const keyboardTex = useMemo(() => createKeyboardTexture(), []);
  const [localHover, setLocalHover] = useState(false);

  const leftLinesRef = useRef([...BASE_LINUX_LINES]);
  const rightLinesRef = useRef([...BASE_PS_LINES]);
  const burstIdxRef = useRef(0);
  const accumRef = useRef(0);
  const cursorRef = useRef(true);

  const isHovered = localHover || hoveredId === 'softwareStartup';
  const { pos, rotY } = WORKBENCH_LAYOUT.laptop;

  useEffect(() => {
    screenCtrl.update(leftLinesRef.current, rightLinesRef.current, true);
  }, [screenCtrl]);

  // Throttled redraw (~3.5 times/sec) so texture updates stay super lightweight
  useFrame((_, delta) => {
    accumRef.current += delta;
    if (accumRef.current >= 0.28) {
      accumRef.current = 0;
      cursorRef.current = !cursorRef.current;
      screenCtrl.update(leftLinesRef.current, rightLinesRef.current, cursorRef.current);
    }
  });

  const triggerTypingBurst = () => {
    const idx = burstIdxRef.current % BURST_LINUX.length;
    burstIdxRef.current += 1;
    leftLinesRef.current = [...leftLinesRef.current.slice(-8), BURST_LINUX[idx]];
    rightLinesRef.current = [...rightLinesRef.current.slice(-8), BURST_PS[idx]];
    screenCtrl.update(leftLinesRef.current, rightLinesRef.current, true);
  };

  return (
    <group
      position={pos}
      rotation={[0, rotY, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        setLocalHover(true);
        soundEngine.playProbeTick();
        onHover('softwareStartup');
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
        triggerTypingBurst();
        soundEngine.playLaptopTyping();
        onSelect('softwareStartup');
      }}
    >
      {/* Aluminum Base Deck (3.1 x 0.12 x 2.1), grounded flat at y = 0 */}
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.1, 0.12, 2.1]} />
        <meshStandardMaterial color="#25272A" metalness={0.45} roughness={0.55} />
      </mesh>

      {/* Recessed Dark-Key Keyboard Grid */}
      <mesh position={[0, 0.122, -0.22]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.68, 1.08]} />
        <meshStandardMaterial map={keyboardTex} roughness={0.78} />
      </mesh>

      {/* Centered Trackpad Indentation */}
      <mesh position={[0, 0.122, 0.63]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.95, 0.54]} />
        <meshStandardMaterial color="#1A1C1F" roughness={0.45} metalness={0.22} />
      </mesh>

      {/* Side USB-C / HDMI Port Recesses */}
      {[-0.45, -0.18, 0.12].map((pz, i) => (
        <mesh key={`port-l-${i}`} position={[-1.552, 0.06, pz]}>
          <boxGeometry args={[0.02, 0.032, i === 0 ? 0.16 : 0.10]} />
          <meshStandardMaterial color="#0D0E10" roughness={0.85} />
        </mesh>
      ))}
      {[-0.36, -0.08].map((pz, i) => (
        <mesh key={`port-r-${i}`} position={[1.552, 0.06, pz]}>
          <boxGeometry args={[0.02, 0.032, 0.11]} />
          <meshStandardMaterial color="#0D0E10" roughness={0.85} />
        </mesh>
      ))}

      {/* Subtle Warm Power LED Pin */}
      <mesh position={[-1.24, 0.122, 0.94]}>
        <cylinderGeometry args={[0.022, 0.022, 0.012, 12]} />
        <meshStandardMaterial
          color="#E5A84E"
          emissive="#E5A84E"
          emissiveIntensity={1.5}
          toneMapped={false}
        />
      </mesh>

      {/* Rear Hinge Barrel */}
      <mesh position={[0, 0.128, -1.02]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.048, 0.048, 2.42, 14]} />
        <meshStandardMaterial color="#1B1D20" metalness={0.5} roughness={0.4} />
      </mesh>

      {/* Hinged Lid / Display Panel (3.1 x 2.05 x 0.08) open at 108° */}
      <group position={[0, 0.13, -1.03]} rotation={[-0.314, 0, 0]}>
        <mesh position={[0, 1.025, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.1, 2.05, 0.08]} />
          <meshStandardMaterial color="#25272A" metalness={0.45} roughness={0.52} />
        </mesh>

        {/* Matte Bezel Frame */}
        <mesh position={[0, 1.025, 0.042]}>
          <boxGeometry args={[2.98, 1.93, 0.018]} />
          <meshStandardMaterial color="#131517" roughness={0.65} />
        </mesh>

        {/* Crisp 1024x640 Split-Screen Terminal + PowerShell Canvas (matte screen avoids pointLight dot glare) */}
        <mesh position={[0, 1.04, 0.054]}>
          <planeGeometry args={[2.86, 1.79]} />
          <meshStandardMaterial
            map={screenCtrl.texture}
            emissive="#FFFFFF"
            emissiveMap={screenCtrl.texture}
            emissiveIntensity={1.15}
            toneMapped={false}
            roughness={0.96}
            metalness={0}
          />
        </mesh>

        {/* Soft local screen glow bouncing onto keyboard in dark room */}
        <pointLight
          color="#9CC0E8"
          intensity={0.48}
          distance={3.4}
          decay={1.2}
          position={[0, 0.42, 0.58]}
        />
      </group>

      {isHovered && !selectedId && (
        <Html position={[0, 2.45, -0.45]} center distanceFactor={11} style={{ pointerEvents: 'none' }}>
          <div className="pointer-events-none whitespace-nowrap rounded border border-[#D4A359]/65 bg-[#1B1E21]/92 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wider text-[#F5F1E8] shadow-lg backdrop-blur-sm">
            LAPTOP — SOFTWARE STARTUP
          </div>
        </Html>
      )}
    </group>
  );
}
