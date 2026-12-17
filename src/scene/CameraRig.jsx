import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { CAMERA_PRESETS } from './boardLayout';

/**
 * Full 360° Zero-G OrbitControls + Smooth Click-to-Zoom Lerp
 * - Removes floor polar restriction so visitors can orbit above, around & underneath
 * - Supports dynamic target tracking for the roaming DIY Hardware Bot ('writing')
 */
export default function CameraRig({ selectedId, botPosRef, resetTick, onOrbitChange }) {
  const controlsRef = useRef();
  const { camera, size } = useThree();

  const desiredPos = useRef(new THREE.Vector3(...CAMERA_PRESETS.overview.desktop.pos));
  const desiredTarget = useRef(new THREE.Vector3(...CAMERA_PRESETS.overview.desktop.target));
  const animatingRef = useRef(true);
  const userInteractingRef = useRef(false);

  const isMobile = size.width < 768;

  useEffect(() => {
    if (selectedId === 'writing' && botPosRef?.current) {
      const bp = botPosRef.current;
      if (isMobile) {
        desiredTarget.current.set(bp.x, bp.y + 0.12, bp.z);
        desiredPos.current.set(bp.x, bp.y + 1.35, bp.z + 3.25);
      } else {
        // Offset target +X so the bigger rover & upward-tilted OLED screen frame on left 55%
        desiredTarget.current.set(bp.x + 0.85, bp.y + 0.24, bp.z);
        desiredPos.current.set(bp.x + 0.95, bp.y + 1.25, bp.z + 2.85);
      }
      animatingRef.current = true;
      return;
    }

    const presetGroup = CAMERA_PRESETS[selectedId || 'overview'] || CAMERA_PRESETS.overview;
    const preset = isMobile ? presetGroup.mobile : presetGroup.desktop;

    if (!selectedId) {
      const aspect = size.width / Math.max(size.height, 1);
      const scale = aspect < 1.35 && !isMobile ? 1.35 / Math.max(aspect, 0.85) : 1.0;
      desiredPos.current.set(
        preset.pos[0] * scale,
        preset.pos[1] * scale,
        preset.pos[2] * scale
      );
    } else {
      desiredPos.current.set(...preset.pos);
    }

    desiredTarget.current.set(...preset.target);
    animatingRef.current = true;
  }, [selectedId, isMobile, size.width, size.height, resetTick, botPosRef]);

  useFrame((_, delta) => {
    if (!controlsRef.current) return;

    if (!selectedId) {
      // Keep free right-click pan cleanly inside the dorm room interior
      controlsRef.current.target.x = THREE.MathUtils.clamp(controlsRef.current.target.x, -7.5, 7.5);
      controlsRef.current.target.y = THREE.MathUtils.clamp(controlsRef.current.target.y, 0.0, 3.2);
      controlsRef.current.target.z = THREE.MathUtils.clamp(controlsRef.current.target.z, -3.2, 4.2);

      if (userInteractingRef.current) {
        animatingRef.current = false;
        return;
      }
    }

    if (animatingRef.current) {
      const alpha = 1 - Math.exp(-6.5 * delta);
      camera.position.lerp(desiredPos.current, alpha);
      controlsRef.current.target.lerp(desiredTarget.current, alpha);
      controlsRef.current.update();

      const posDist = camera.position.distanceTo(desiredPos.current);
      const tgtDist = controlsRef.current.target.distanceTo(desiredTarget.current);
      if (posDist < 0.018 && tgtDist < 0.018) {
        camera.position.copy(desiredPos.current);
        controlsRef.current.target.copy(desiredTarget.current);
        controlsRef.current.update();
        animatingRef.current = false;
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={!selectedId}
      enableRotate
      enableZoom
      enablePan
      screenSpacePanning={false}
      enableDamping
      dampingFactor={0.075}
      minDistance={2.8}
      maxDistance={19.0}
      minAzimuthAngle={-Math.PI * 0.40}
      maxAzimuthAngle={Math.PI * 0.40}
      minPolarAngle={0.22}
      maxPolarAngle={Math.PI / 2.22}
      onStart={() => {
        userInteractingRef.current = true;
        animatingRef.current = false;
        if (onOrbitChange) onOrbitChange(true);
      }}
      onEnd={() => {
        userInteractingRef.current = false;
      }}
    />
  );
}
