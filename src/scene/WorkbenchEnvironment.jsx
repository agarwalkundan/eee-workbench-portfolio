import { useMemo } from 'react';
import { ContactShadows } from '@react-three/drei';
import { TABLE_W, TABLE_D, ESD_W, ESD_D } from '../data/workbenchLayout';
import { SHARED_MAT } from './sharedGeometries';
import { createWoodDeskTexture, createEsdMatTexture } from './textures';
import LightingRig from '../components/scene/LightingRig';
import WorkbenchLedStrip from '../components/scene/WorkbenchLedStrip';
import DormRoom from '../components/scene/DormRoom';
import RoamingBot from '../components/scene/RoamingBot';
import EngineeringLaptop from '../components/scene/EngineeringLaptop';
import RoboticArm from '../components/scene/RoboticArm';
import BenchDrone from '../components/scene/BenchDrone';
import {
  EngineeringNotebookProp,
  StickyNotesClusterProp,
  CoffeeMugProp,
  OrganizerBoxProp,
} from './DeskPortfolioProps';
import {
  OscilloscopeProp,
  DcPowerSupplyProp,
  SolderingStationAndFumeExtractor,
  MiniBreadboardProp,
  DigitalMultimeterProp,
  CaliperStrippersAndSpool,
  DeskLampProp,
} from './LabGearProps';

/**
 * Grounded 16 x 9.5 Matte Wood-Grain Workbench (y = 0 top surface),
 * ESD Mat (y = 0.01), Permanent Dim Lab Lighting + Mouse Spotlight,
 * and Complete Grounded Hardware Constellation + Roaming Bot
 */
export default function WorkbenchEnvironment({
  botPosRef,
  hoveredId,
  selectedId,
  onHover,
  onSelect,
  onDeselect,
  potIndex,
  relayClosed,
  scopeModeIdx,
  onCycleScope,
  psuIndex,
  onCyclePsu,
  dmmModeIdx,
  onCycleDmmMode,
}) {
  const woodTex = useMemo(() => {
    const tex = createWoodDeskTexture();
    tex.repeat.set(3, 2);
    return tex;
  }, []);
  const esdTex = useMemo(() => createEsdMatTexture(), []);

  return (
    <group>
      {/* Minimal Modern College Dorm Shell & Grounding Legs (non-interactive) */}
      <DormRoom />

      {/* Permanent Night Lab Lighting + Dual-Glow 4-Edge Perimeter LED Strip */}
      <LightingRig />
      <WorkbenchLedStrip />

      {/* 18 x 10.5 Matte Wood-Grain Workbench (#5C4033, roughness 0.82), top surface at y = 0 */}
      <mesh
        position={[0, -0.12, 0]}
        receiveShadow
        onClick={(e) => {
          if (e.delta > 6) return;
          if (selectedId) {
            e.stopPropagation();
            onDeselect();
          }
        }}
      >
        <boxGeometry args={[TABLE_W, 0.24, TABLE_D]} />
        <meshStandardMaterial map={woodTex} roughness={0.82} metalness={0.04} />
      </mesh>

      {/* Dark Slate-Grey ESD Soldering Mat (#2A2E30) centered at (0, 0.01, 0) */}
      <group
        position={[0, 0.01, 0]}
        onClick={(e) => {
          if (e.delta > 6) return;
          if (selectedId) {
            e.stopPropagation();
            onDeselect();
          }
        }}
      >
        <mesh receiveShadow>
          <boxGeometry args={[ESD_W, 0.02, ESD_D]} />
          <meshStandardMaterial map={esdTex} roughness={0.86} metalness={0.05} />
        </mesh>
        {/* Grounding snap stud */}
        <mesh position={[-ESD_W / 2 + 0.25, 0.014, ESD_D / 2 - 0.22]} material={SHARED_MAT.brass}>
          <cylinderGeometry args={[0.07, 0.08, 0.014, 14]} />
        </mesh>
      </group>

      {/* Soft Baked Contact Shadow on ESD Mat beneath the Floating Perfboard */}
      <ContactShadows
        position={[0, 0.022, 0]}
        opacity={0.62}
        scale={7.2}
        blur={2.0}
        far={2.0}
        frames={1}
        resolution={256}
        color="#0A0B0B"
      />

      {/* --- New Grounded Workbench Features --- */}
      <RoamingBot
        botPosRef={botPosRef}
        hoveredId={hoveredId}
        selectedId={selectedId}
        onHover={onHover}
        onSelect={onSelect}
      />

      <EngineeringLaptop
        hoveredId={hoveredId}
        selectedId={selectedId}
        onHover={onHover}
        onSelect={onSelect}
      />

      <RoboticArm
        hoveredId={hoveredId}
        selectedId={selectedId}
        onHover={onHover}
        onSelect={onSelect}
      />

      <BenchDrone selectedId={selectedId} />

      {/* --- Portfolio-Linked Grounded Desk Items --- */}
      <EngineeringNotebookProp
        hoveredId={hoveredId}
        selectedId={selectedId}
        onHover={onHover}
        onSelect={onSelect}
      />
      <StickyNotesClusterProp
        hoveredId={hoveredId}
        selectedId={selectedId}
        onHover={onHover}
        onSelect={onSelect}
      />
      <CoffeeMugProp
        hoveredId={hoveredId}
        selectedId={selectedId}
        onHover={onHover}
        onSelect={onSelect}
      />
      <OrganizerBoxProp
        hoveredId={hoveredId}
        selectedId={selectedId}
        onHover={onHover}
        onSelect={onSelect}
      />

      {/* --- Tactile Grounded Lab Gear --- */}
      <OscilloscopeProp
        scopeModeIdx={scopeModeIdx}
        onCycleScope={onCycleScope}
        selectedId={selectedId}
      />
      <DcPowerSupplyProp
        psuIndex={psuIndex}
        onCyclePsu={onCyclePsu}
        selectedId={selectedId}
      />
      <SolderingStationAndFumeExtractor selectedId={selectedId} />
      <MiniBreadboardProp selectedId={selectedId} />
      <DigitalMultimeterProp
        hoveredId={hoveredId}
        selectedId={selectedId}
        potIndex={potIndex}
        relayClosed={relayClosed}
        dmmModeIdx={dmmModeIdx}
        onCycleDmmMode={onCycleDmmMode}
      />
      <CaliperStrippersAndSpool selectedId={selectedId} />
      <DeskLampProp selectedId={selectedId} />
    </group>
  );
}
