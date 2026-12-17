import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import { BOARD_Y, BOARD_SCALE } from './boardLayout';
import PerfboardBase from './PerfboardBase';
import {
  BatteryAndSwitch,
  MicrocontrollerIC,
  LcdModule,
  ResistorPotBank,
  ToggleRelaySwitch,
  CapacitorBank,
  StatusLedArray,
  PinHeaderModule,
} from './BoardComponents';

/**
 * Floating perfboard centerpiece hovering at (0, 0.45, 0) above the ESD mat.
 * - Gentle <Float> bobbing & subtle mouse-parallax tilt in overview mode
 * - Smoothly freezes back to neutral pose when zoomed into any item
 * - Always powered ON from load
 */
export default function PerfboardAssembly({
  selectedId,
  hoveredId,
  onHover,
  onSelect,
  potIndex,
  onRotatePot,
  relayClosed,
  onToggleRelay,
  onHoverSubLabel,
  pulseSpeed,
  pulseIntensity,
}) {
  const isOverview = !selectedId;
  const floatRef = useRef();
  const parallaxRef = useRef();

  useFrame((state, delta) => {
    const smooth = 1 - Math.exp(-7 * delta);

    if (parallaxRef.current) {
      const targetRotX = isOverview ? -state.pointer.y * 0.035 : 0;
      const targetRotZ = isOverview ? -state.pointer.x * 0.04 : 0;
      parallaxRef.current.rotation.x = THREE.MathUtils.lerp(
        parallaxRef.current.rotation.x,
        targetRotX,
        smooth
      );
      parallaxRef.current.rotation.z = THREE.MathUtils.lerp(
        parallaxRef.current.rotation.z,
        targetRotZ,
        smooth
      );
    }

    if (!isOverview && floatRef.current) {
      floatRef.current.position.y = THREE.MathUtils.lerp(floatRef.current.position.y, 0, smooth);
      floatRef.current.rotation.x = THREE.MathUtils.lerp(floatRef.current.rotation.x, 0, smooth);
      floatRef.current.rotation.y = THREE.MathUtils.lerp(floatRef.current.rotation.y, 0, smooth);
      floatRef.current.rotation.z = THREE.MathUtils.lerp(floatRef.current.rotation.z, 0, smooth);
      floatRef.current.updateMatrix();
    }
  });

  return (
    <group position={[0, BOARD_Y, 0]} scale={BOARD_SCALE}>
      <group ref={parallaxRef}>
        <Float
          ref={floatRef}
          enabled={isOverview}
          speed={1.35}
          rotationIntensity={0.075}
          floatIntensity={0.14}
          floatingRange={[-0.035, 0.045]}
        >
          <PerfboardBase
            hoveredId={hoveredId}
            selectedId={selectedId}
            boardPowered={true}
            pulseSpeed={pulseSpeed}
            pulseIntensity={pulseIntensity}
          />

          <BatteryAndSwitch
            hoveredId={hoveredId}
            selectedId={selectedId}
            onHover={onHover}
            onSelect={onSelect}
            onHoverSubLabel={onHoverSubLabel}
          />

          <MicrocontrollerIC
            hoveredId={hoveredId}
            selectedId={selectedId}
            onHover={onHover}
            onSelect={onSelect}
          />

          <LcdModule
            hoveredId={hoveredId}
            selectedId={selectedId}
            onHover={onHover}
            onSelect={onSelect}
          />

          <ResistorPotBank
            hoveredId={hoveredId}
            selectedId={selectedId}
            onHover={onHover}
            onSelect={onSelect}
            potIndex={potIndex}
            onRotatePot={onRotatePot}
            onHoverSubLabel={onHoverSubLabel}
          />

          <ToggleRelaySwitch
            hoveredId={hoveredId}
            selectedId={selectedId}
            onHover={onHover}
            onSelect={onSelect}
            relayClosed={relayClosed}
            onToggleRelay={onToggleRelay}
          />

          <CapacitorBank
            hoveredId={hoveredId}
            selectedId={selectedId}
            onHover={onHover}
            onSelect={onSelect}
          />

          <StatusLedArray
            hoveredId={hoveredId}
            selectedId={selectedId}
            onHover={onHover}
            onSelect={onSelect}
          />

          <PinHeaderModule
            hoveredId={hoveredId}
            selectedId={selectedId}
            onHover={onHover}
            onSelect={onSelect}
          />
        </Float>
      </group>
    </group>
  );
}
