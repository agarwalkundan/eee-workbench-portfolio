import { Suspense, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import WorkbenchEnvironment from './WorkbenchEnvironment';
import PerfboardAssembly from './PerfboardAssembly';
import CameraRig from './CameraRig';
import { CAMERA_PRESETS } from './boardLayout';
import { PSU_VOLTAGES } from '../data/portfolioData';

/**
 * Main 3D Dim Moody Grounded EEE Workbench Canvas
 */
export default function WorkbenchCanvas({
  selectedId,
  hoveredId,
  onHover,
  onSelect,
  onDeselect,
  potIndex,
  onRotatePot,
  relayClosed,
  onToggleRelay,
  resetTick,
  onOrbitChange,
  onHoverSubLabel,
  scopeModeIdx,
  onCycleScope,
  psuIndex,
  onCyclePsu,
  dmmModeIdx,
  onCycleDmmMode,
}) {
  const activePsu = PSU_VOLTAGES[psuIndex] || PSU_VOLTAGES[1];
  const botPosRef = useRef(new THREE.Vector3(0, 0, 2.7));

  return (
    <Canvas
      shadows="soft"
      dpr={[1, 1.5]}
      camera={{ fov: 40, near: 0.1, far: 80, position: CAMERA_PRESETS.overview.desktop.pos }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.0,
      }}
      onPointerMissed={() => {
        if (selectedId) onDeselect();
      }}
    >
      <Suspense fallback={null}>
        {/* Low-intensity studio reflection map for subtle brass/aluminum rim glints */}
        <Environment frames={1} resolution={256} environmentIntensity={0.14}>
          <Lightformer
            form="rect"
            intensity={1.15}
            color="#A9BAC9"
            scale={[14, 9, 1]}
            position={[0, 10, 2]}
            rotation={[Math.PI / 2, 0, 0]}
          />
          <Lightformer
            form="circle"
            intensity={2.2}
            color="#FFE2AD"
            scale={[5, 5, 1]}
            position={[6, 5, -3]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={0.7}
            color="#D9E2EC"
            scale={[9, 4, 1]}
            position={[-8, 3.5, 2]}
            target={[0, 0, 0]}
          />
        </Environment>

        <WorkbenchEnvironment
          botPosRef={botPosRef}
          hoveredId={hoveredId}
          selectedId={selectedId}
          onHover={onHover}
          onSelect={onSelect}
          onDeselect={onDeselect}
          potIndex={potIndex}
          relayClosed={relayClosed}
          scopeModeIdx={scopeModeIdx}
          onCycleScope={onCycleScope}
          psuIndex={psuIndex}
          onCyclePsu={onCyclePsu}
          dmmModeIdx={dmmModeIdx}
          onCycleDmmMode={onCycleDmmMode}
        />

        <PerfboardAssembly
          selectedId={selectedId}
          hoveredId={hoveredId}
          onHover={onHover}
          onSelect={onSelect}
          potIndex={potIndex}
          onRotatePot={onRotatePot}
          relayClosed={relayClosed}
          onToggleRelay={onToggleRelay}
          onHoverSubLabel={onHoverSubLabel}
          pulseSpeed={activePsu.pulseSpeed}
          pulseIntensity={activePsu.pulseIntensity}
        />

        <CameraRig
          selectedId={selectedId}
          botPosRef={botPosRef}
          resetTick={resetTick}
          onOrbitChange={onOrbitChange}
        />
      </Suspense>
    </Canvas>
  );
}
