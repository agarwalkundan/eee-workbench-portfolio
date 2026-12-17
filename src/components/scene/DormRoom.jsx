import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  createOakFloorTexture,
  createNightWindowSkyTexture,
  createMinimalArtTexture,
} from '../../scene/textures';

const NOOP_RAYCAST = () => null;

const LEFT_BOOKS_LOWER = [
  { w: 0.24, h: 1.38, d: 0.92, c: '#6B2D38' },
  { w: 0.20, h: 1.24, d: 0.88, c: '#DDD4C4' },
  { w: 0.26, h: 1.44, d: 0.94, c: '#425947' },
  { w: 0.22, h: 1.30, d: 0.90, c: '#27292B' },
  { w: 0.24, h: 1.36, d: 0.92, c: '#7A5F47' },
];

const LEFT_BOOKS_UPPER = [
  { w: 0.24, h: 1.34, d: 0.90, c: '#425947' },
  { w: 0.22, h: 1.26, d: 0.88, c: '#6B2D38' },
  { w: 0.26, h: 1.42, d: 0.92, c: '#27292B' },
  { w: 0.22, h: 1.22, d: 0.86, c: '#DDD4C4' },
];

const RIGHT_BOOKS_HIGH = [
  { w: 0.24, h: 1.34, d: 0.90, c: '#27292B' },
  { w: 0.22, h: 1.28, d: 0.88, c: '#6B2D38' },
  { w: 0.24, h: 1.38, d: 0.92, c: '#DDD4C4' },
  { w: 0.26, h: 1.32, d: 0.90, c: '#425947' },
];

const BLIND_SLAT_YS = [10.0, 10.33, 10.66, 10.99, 11.32, 11.65, 11.98, 12.31];

/**
 * Minimal Modern College Dorm Room Shell & Grounded Furnishings
 * - Purely non-interactive visual background (disables raycast on all child meshes)
 * - Grounds the 18 x 10.5 desk onto oak floor (y = -7.5) with steel T-frame legs & cable tray
 * - Includes genuine 0.9-deep recessed night window, city skyline, bed, shelves, wardrobe & art
 * - Zero shadow-casting lights; low polygon counts for locked 60fps performance
 */
export default function DormRoom() {
  const roomRef = useRef();

  const oakFloorTex = useMemo(() => {
    const tex = createOakFloorTexture();
    tex.repeat.set(6, 6);
    return tex;
  }, []);
  const skyTex = useMemo(() => createNightWindowSkyTexture(), []);
  const artLeftTex = useMemo(() => createMinimalArtTexture(0), []);
  const artRightTex = useMemo(() => createMinimalArtTexture(1), []);

  // Zero pointer interception across all dorm meshes so desk tools & raycast plane are never blocked
  useLayoutEffect(() => {
    if (!roomRef.current) return;
    roomRef.current.traverse((obj) => {
      if (obj.isMesh) {
        obj.raycast = NOOP_RAYCAST;
      }
    });
  }, []);

  return (
    <group ref={roomRef}>
      {/* ==================== 1. ROOM SHELL (1 unit ~ 10cm, Floor y = -7.5) ==================== */}
      {/* Warm-Oak Floor (39 x 36, top surface at y = -7.5) */}
      <mesh position={[-1.0, -7.55, 11.5]} receiveShadow>
        <boxGeometry args={[39.2, 0.10, 36.2]} />
        <meshStandardMaterial map={oakFloorTex} roughness={0.78} metalness={0.04} />
      </mesh>

      {/* Minimal Woven Charcoal-Oatmeal Area Rug (#2C2D2B) at y = -7.48 under desk & bed zone */}
      <group position={[-5.2, -7.48, 2.2]}>
        <mesh receiveShadow>
          <boxGeometry args={[21.5, 0.04, 13.8]} />
          <meshStandardMaterial color="#2C2D2B" roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.005, 0]}>
          <boxGeometry args={[21.8, 0.025, 14.1]} />
          <meshStandardMaterial color="#3A3833" roughness={0.95} />
        </mesh>
      </group>

      {/* Clean Back Wall at z = -6.0 (4 panels framing genuine 0.9u deep window recess: x -6.4..6.4, y 2.0..12.8) */}
      {/* Left panel */}
      <mesh position={[-13.45, 5.5, -6.45]}>
        <boxGeometry args={[14.1, 26, 0.90]} />
        <meshStandardMaterial color="#34312C" roughness={0.92} />
      </mesh>
      {/* Right panel */}
      <mesh position={[12.45, 5.5, -6.45]}>
        <boxGeometry args={[12.1, 26, 0.90]} />
        <meshStandardMaterial color="#34312C" roughness={0.92} />
      </mesh>
      {/* Bottom panel below window */}
      <mesh position={[0, -2.75, -6.45]}>
        <boxGeometry args={[12.8, 9.5, 0.90]} />
        <meshStandardMaterial color="#34312C" roughness={0.92} />
      </mesh>
      {/* Top panel above window */}
      <mesh position={[0, 15.65, -6.45]}>
        <boxGeometry args={[12.8, 5.7, 0.90]} />
        <meshStandardMaterial color="#34312C" roughness={0.92} />
      </mesh>

      {/* Left Wall (x = -20.5) & Right Wall (x = +18.5) */}
      <mesh position={[-20.55, 5.5, 11.5]}>
        <boxGeometry args={[0.10, 26, 36.2]} />
        <meshStandardMaterial color="#34312C" roughness={0.92} />
      </mesh>
      <mesh position={[18.55, 5.5, 11.5]}>
        <boxGeometry args={[0.10, 26, 36.2]} />
        <meshStandardMaterial color="#34312C" roughness={0.92} />
      </mesh>

      {/* Clean Matte Warm-Grey Ceiling (y = 18.5) */}
      <mesh position={[-1.0, 18.55, 11.5]}>
        <boxGeometry args={[39.2, 0.10, 36.2]} />
        <meshStandardMaterial color="#292826" roughness={0.94} />
      </mesh>

      {/* Slim Matte-Charcoal Floor Baseboards */}
      <mesh position={[-1.0, -7.12, -5.94]}>
        <boxGeometry args={[38.9, 0.76, 0.12]} />
        <meshStandardMaterial color="#1D1F21" roughness={0.72} />
      </mesh>
      <mesh position={[-20.44, -7.12, 11.5]}>
        <boxGeometry args={[0.12, 0.76, 36.0]} />
        <meshStandardMaterial color="#1D1F21" roughness={0.72} />
      </mesh>
      <mesh position={[18.44, -7.12, 11.5]}>
        <boxGeometry args={[0.12, 0.76, 36.0]} />
        <meshStandardMaterial color="#1D1F21" roughness={0.72} />
      </mesh>

      {/* ==================== 2. WORKBENCH T-FRAME STEEL LEGS & CABLE TRAY ==================== */}
      {[-7.4, 7.4].map((lx, idx) => (
        <group key={idx} position={[lx, 0, 0]}>
          {/* Top front-to-back support gusset beam */}
          <mesh position={[0, -0.35, -0.2]}>
            <boxGeometry args={[0.42, 0.22, 8.6]} />
            <meshStandardMaterial color="#1B1D1F" metalness={0.5} roughness={0.55} />
          </mesh>
          {/* Vertical rectangular steel column from underside (y = -0.30) to floor (y = -7.48) */}
          <mesh position={[0, -3.89, -0.6]}>
            <boxGeometry args={[0.42, 7.18, 0.58]} />
            <meshStandardMaterial color="#1B1D1F" metalness={0.5} roughness={0.55} />
          </mesh>
          {/* Floor T-foot skid & leveling pads resting on y = -7.5 */}
          <mesh position={[0, -7.36, -0.2]}>
            <boxGeometry args={[0.48, 0.24, 7.6]} />
            <meshStandardMaterial color="#1B1D1F" metalness={0.5} roughness={0.55} />
          </mesh>
          <mesh position={[0, -7.47, 3.2]}>
            <cylinderGeometry args={[0.18, 0.20, 0.06, 12]} />
            <meshStandardMaterial color="#131416" roughness={0.85} />
          </mesh>
          <mesh position={[0, -7.47, -3.6]}>
            <cylinderGeometry args={[0.18, 0.20, 0.06, 12]} />
            <meshStandardMaterial color="#131416" roughness={0.85} />
          </mesh>
        </group>
      ))}
      {/* Horizontal structural crossbar + under-desk cable management tray */}
      <mesh position={[0, -4.55, -2.5]}>
        <boxGeometry args={[14.8, 0.30, 0.32]} />
        <meshStandardMaterial color="#1B1D1F" metalness={0.5} roughness={0.55} />
      </mesh>
      <mesh position={[0, -0.66, -3.55]}>
        <boxGeometry args={[13.6, 0.28, 0.92]} />
        <meshStandardMaterial color="#1B1D1F" metalness={0.48} roughness={0.6} />
      </mesh>

      {/* ==================== 3. RECESSED NIGHT WINDOW HERO BACKDROP ==================== */}
      {/* Dark-Charcoal Aluminum Recess Jambs, Head & Vertical Center Mullion */}
      <mesh position={[0, 12.71, -6.48]}>
        <boxGeometry args={[12.8, 0.18, 0.88]} />
        <meshStandardMaterial color="#1C1E20" metalness={0.52} roughness={0.5} />
      </mesh>
      <mesh position={[-6.31, 7.4, -6.48]}>
        <boxGeometry args={[0.18, 10.8, 0.88]} />
        <meshStandardMaterial color="#1C1E20" metalness={0.52} roughness={0.5} />
      </mesh>
      <mesh position={[6.31, 7.4, -6.48]}>
        <boxGeometry args={[0.18, 10.8, 0.88]} />
        <meshStandardMaterial color="#1C1E20" metalness={0.52} roughness={0.5} />
      </mesh>
      <mesh position={[0, 7.4, -6.58]}>
        <boxGeometry args={[0.24, 10.65, 0.32]} />
        <meshStandardMaterial color="#1C1E20" metalness={0.55} roughness={0.48} />
      </mesh>

      {/* Clean Warm-Oak Windowsill (y = 2.0) */}
      <mesh position={[0, 2.04, -6.30]}>
        <boxGeometry args={[13.3, 0.18, 1.32]} />
        <meshStandardMaterial color="#6B5039" roughness={0.76} />
      </mesh>

      {/* Tiny Minimal Terracotta Potted Plant on Far-Left Sill Corner */}
      <group position={[-5.45, 2.13, -6.22]}>
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.30, 0.22, 0.48, 14]} />
          <meshStandardMaterial color="#9E563B" roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.47, 0]}>
          <cylinderGeometry args={[0.27, 0.27, 0.04, 14]} />
          <meshStandardMaterial color="#3A291E" roughness={0.95} />
        </mesh>
        {[
          [0, 0.68, 0, 0.22],
          [-0.16, 0.60, 0.08, 0.17],
          [0.16, 0.62, -0.06, 0.18],
          [0.04, 0.58, 0.16, 0.16],
        ].map(([px, py, pz, r], i) => (
          <mesh key={i} position={[px, py, pz]}>
            <sphereGeometry args={[r, 12, 12]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#425947' : '#516B55'} roughness={0.82} />
          </mesh>
        ))}
      </group>

      {/* Minimal Partially Raised Horizontal Blinds (Top ~28% of window: y = 9.8..12.6) */}
      <mesh position={[0, 12.52, -6.26]}>
        <boxGeometry args={[12.38, 0.22, 0.26]} />
        <meshStandardMaterial color="#202225" roughness={0.58} metalness={0.3} />
      </mesh>
      {BLIND_SLAT_YS.map((sy, idx) => (
        <mesh key={idx} position={[0, sy, -6.26]} rotation={[0.22, 0, 0]}>
          <boxGeometry args={[12.2, 0.04, 0.22]} />
          <meshStandardMaterial color="#878074" roughness={0.74} />
        </mesh>
      ))}
      {[-3.6, 3.6].map((cx, idx) => (
        <mesh key={idx} position={[cx, 11.2, -6.26]}>
          <boxGeometry args={[0.03, 2.55, 0.03]} />
          <meshStandardMaterial color="#2A2B2E" roughness={0.85} />
        </mesh>
      ))}

      {/* Night Sky & Distant City Lights Plane (z = -7.15) */}
      <mesh position={[0, 7.4, -7.15]}>
        <planeGeometry args={[13.8, 11.4]} />
        <meshBasicMaterial map={skyTex} toneMapped={false} />
      </mesh>

      {/* Subtle Window Glass Pane (z = -6.65) */}
      <mesh position={[0, 7.4, -6.65]}>
        <planeGeometry args={[12.45, 10.65]} />
        <meshStandardMaterial
          color="#C8D6E8"
          transparent
          opacity={0.07}
          roughness={0.1}
          metalness={0.25}
          depthWrite={false}
        />
      </mesh>

      {/* ==================== 4. MINIMAL MODERN DORM FURNISHINGS ==================== */}
      {/* Back Wall Left: Two Oak Floating Shelves (y = 5.6, y = 9.2) */}
      <group position={[-10.95, 5.6, -5.35]}>
        <mesh>
          <boxGeometry args={[5.8, 0.18, 1.3]} />
          <meshStandardMaterial color="#6E5039" roughness={0.76} />
        </mesh>
        {/* Tidy hardcover books on left end of lower shelf */}
        {LEFT_BOOKS_LOWER.map((b, i) => (
          <mesh key={i} position={[-2.4 + i * 0.27, 0.09 + b.h / 2, 0.05]}>
            <boxGeometry args={[b.w, b.h, b.d]} />
            <meshStandardMaterial color={b.c} roughness={0.84} />
          </mesh>
        ))}
        {/* Minimal ceramic vessel & storage box */}
        <mesh position={[0.45, 0.44, 0.08]}>
          <cylinderGeometry args={[0.28, 0.34, 0.70, 14]} />
          <meshStandardMaterial color="#D5CCB9" roughness={0.8} />
        </mesh>
        <mesh position={[1.85, 0.46, 0.02]}>
          <boxGeometry args={[1.38, 0.74, 0.96]} />
          <meshStandardMaterial color="#2A2C2E" roughness={0.8} />
        </mesh>
        <mesh position={[1.85, 0.86, 0.02]}>
          <boxGeometry args={[1.44, 0.08, 1.02]} />
          <meshStandardMaterial color="#6E5039" roughness={0.75} />
        </mesh>
      </group>

      <group position={[-10.95, 9.2, -5.35]}>
        <mesh>
          <boxGeometry args={[5.8, 0.18, 1.3]} />
          <meshStandardMaterial color="#6E5039" roughness={0.76} />
        </mesh>
        {LEFT_BOOKS_UPPER.map((b, i) => (
          <mesh key={i} position={[1.25 + i * 0.27, 0.09 + b.h / 2, 0.05]}>
            <boxGeometry args={[b.w, b.h, b.d]} />
            <meshStandardMaterial color={b.c} roughness={0.84} />
          </mesh>
        ))}
        <mesh position={[-1.55, 0.34, 0.06]}>
          <boxGeometry args={[1.25, 0.50, 0.82]} />
          <meshStandardMaterial color="#3E4C42" roughness={0.82} />
        </mesh>
      </group>

      {/* Framed Minimal Art Print — Back-Left Wall */}
      <group position={[-16.4, 7.0, -5.94]}>
        <mesh>
          <boxGeometry args={[2.76, 3.56, 0.12]} />
          <meshStandardMaterial color="#1B1D1F" roughness={0.62} />
        </mesh>
        <mesh position={[0, 0, 0.07]}>
          <planeGeometry args={[2.46, 3.26]} />
          <meshStandardMaterial map={artLeftTex} roughness={0.88} />
        </mesh>
      </group>

      {/* Back Wall Right (kept high above towering 5.2u Robotic Arm): High Shelf (y = 9.4) & Framed Print */}
      <group position={[10.95, 9.4, -5.35]}>
        <mesh>
          <boxGeometry args={[4.8, 0.18, 1.3]} />
          <meshStandardMaterial color="#6E5039" roughness={0.76} />
        </mesh>
        {RIGHT_BOOKS_HIGH.map((b, i) => (
          <mesh key={i} position={[-1.8 + i * 0.27, 0.09 + b.h / 2, 0.05]}>
            <boxGeometry args={[b.w, b.h, b.d]} />
            <meshStandardMaterial color={b.c} roughness={0.84} />
          </mesh>
        ))}
        {/* Minimal dark matte desk clock */}
        <mesh position={[1.15, 0.45, 0.12]}>
          <boxGeometry args={[0.92, 0.72, 0.28]} />
          <meshStandardMaterial color="#1B1D1F" roughness={0.65} />
        </mesh>
        <mesh position={[1.15, 0.46, 0.27]}>
          <circleGeometry args={[0.24, 16]} />
          <meshStandardMaterial color="#DDD5C5" roughness={0.85} />
        </mesh>
      </group>

      <group position={[14.8, 6.8, -5.94]}>
        <mesh>
          <boxGeometry args={[2.76, 3.56, 0.12]} />
          <meshStandardMaterial color="#1B1D1F" roughness={0.62} />
        </mesh>
        <mesh position={[0, 0, 0.07]}>
          <planeGeometry args={[2.46, 3.26]} />
          <meshStandardMaterial map={artRightTex} roughness={0.88} />
        </mesh>
      </group>

      {/* Left Side of Room: Tidy Modern Platform Bed (x: -19.8..-12.8, z: -2.5..+6.8, on y = -7.5) */}
      <group position={[-16.3, -7.5, 2.15]}>
        {/* Oak platform base & headboard against left wall */}
        <mesh position={[0, 0.55, 0]}>
          <boxGeometry args={[7.0, 1.10, 9.3]} />
          <meshStandardMaterial color="#634B37" roughness={0.78} />
        </mesh>
        <mesh position={[-3.32, 2.25, 0]}>
          <boxGeometry args={[0.36, 4.10, 9.3]} />
          <meshStandardMaterial color="#584230" roughness={0.78} />
        </mesh>
        {/* Crisp off-white mattress */}
        <mesh position={[0.12, 1.55, 0]}>
          <boxGeometry args={[6.45, 0.92, 8.9]} />
          <meshStandardMaterial color="#DED8CA" roughness={0.92} />
        </mesh>
        {/* Matte olive-charcoal duvet (#36403A) draped cleanly over lower 70% */}
        <mesh position={[0.16, 1.66, 1.15]}>
          <boxGeometry args={[6.62, 0.86, 6.75]} />
          <meshStandardMaterial color="#36403A" roughness={0.94} />
        </mesh>
        {/* Two clean pillows against headboard */}
        <mesh position={[-2.15, 2.26, -2.0]} rotation={[0, 0, -0.22]}>
          <boxGeometry args={[1.55, 0.52, 3.1]} />
          <meshStandardMaterial color="#E5DFD2" roughness={0.92} />
        </mesh>
        <mesh position={[-2.15, 2.26, 2.0]} rotation={[0, 0, -0.22]}>
          <boxGeometry args={[1.55, 0.52, 3.1]} />
          <meshStandardMaterial color="#E5DFD2" roughness={0.92} />
        </mesh>
      </group>

      {/* Nightstand & Cozy Warm Bedside Lamp ([-18.2, -7.5, -4.3]) */}
      <group position={[-18.2, -7.5, -4.3]}>
        <mesh position={[0, 1.15, 0]}>
          <boxGeometry args={[2.35, 2.30, 1.95]} />
          <meshStandardMaterial color="#614936" roughness={0.76} />
        </mesh>
        {/* Drawer line + dark handle */}
        <mesh position={[1.19, 1.65, 0]}>
          <boxGeometry args={[0.04, 0.72, 1.68]} />
          <meshStandardMaterial color="#57402F" roughness={0.78} />
        </mesh>
        <mesh position={[1.22, 1.65, 0]}>
          <boxGeometry args={[0.04, 0.08, 0.48]} />
          <meshStandardMaterial color="#1C1E20" roughness={0.5} />
        </mesh>
        {/* Sleek Linen-Shade Bedside Table Lamp */}
        <mesh position={[0, 2.38, 0]}>
          <cylinderGeometry args={[0.42, 0.46, 0.16, 14]} />
          <meshStandardMaterial color="#1D1F21" roughness={0.55} />
        </mesh>
        <mesh position={[0, 3.18, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 1.50, 12]} />
          <meshStandardMaterial color="#1D1F21" roughness={0.52} />
        </mesh>
        <mesh position={[0, 4.18, 0]}>
          <cylinderGeometry args={[0.68, 0.84, 1.24, 18]} />
          <meshStandardMaterial
            color="#FFE2B8"
            emissive="#FFD59E"
            emissiveIntensity={1.25}
            toneMapped={false}
            roughness={0.85}
          />
        </mesh>
      </group>

      {/* Right Wall: Minimalist Wardrobe / Cabinet (x = +17.2) + Warm Wall Sconce */}
      <group position={[17.2, 1.0, 0.25]}>
        <mesh>
          <boxGeometry args={[2.4, 17.0, 5.5]} />
          <meshStandardMaterial color="#222427" roughness={0.72} />
        </mesh>
        {/* Flush warm-oak front door panels & slim charcoal handles */}
        <mesh position={[-1.22, 0, -1.35]}>
          <boxGeometry args={[0.08, 16.4, 2.55]} />
          <meshStandardMaterial color="#684E3A" roughness={0.76} />
        </mesh>
        <mesh position={[-1.22, 0, 1.35]}>
          <boxGeometry args={[0.08, 16.4, 2.55]} />
          <meshStandardMaterial color="#684E3A" roughness={0.76} />
        </mesh>
        <mesh position={[-1.28, -0.5, -0.32]}>
          <boxGeometry args={[0.06, 2.2, 0.08]} />
          <meshStandardMaterial color="#181A1C" roughness={0.45} metalness={0.5} />
        </mesh>
        <mesh position={[-1.28, -0.5, 0.32]}>
          <boxGeometry args={[0.06, 2.2, 0.08]} />
          <meshStandardMaterial color="#181A1C" roughness={0.45} metalness={0.5} />
        </mesh>
      </group>

      {/* Architectural Warm Wall Sconce on Right Wall ([18.2, 6.2, 5.8]) */}
      <group position={[18.2, 6.2, 5.8]}>
        <mesh>
          <boxGeometry args={[0.38, 1.15, 0.65]} />
          <meshStandardMaterial color="#1D1F21" roughness={0.55} metalness={0.35} />
        </mesh>
        <mesh position={[-0.12, 0.60, 0]}>
          <boxGeometry args={[0.30, 0.06, 0.56]} />
          <meshStandardMaterial
            color="#FFE2B8"
            emissive="#FFD59E"
            emissiveIntensity={1.45}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[-0.12, -0.60, 0]}>
          <boxGeometry args={[0.30, 0.06, 0.56]} />
          <meshStandardMaterial
            color="#FFE2B8"
            emissive="#FFD59E"
            emissiveIntensity={1.35}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}
