import { useState, useEffect, useCallback } from 'react';
import WorkbenchCanvas from './scene/WorkbenchCanvas';
import WorkbenchHud from './components/WorkbenchHud';
import InfoDrawer from './components/InfoDrawer';
import CanvasErrorBoundary from './components/CanvasErrorBoundary';
import { soundEngine } from './utils/soundEngine';
import {
  SKILL_CATEGORIES,
  OSCILLOSCOPE_MODES,
  PSU_VOLTAGES,
  DMM_MODES,
} from './data/portfolioData';

export default function App() {
  const [selectedId, setSelectedId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [hoverSubLabel, setHoverSubLabel] = useState(null);

  // Interactive 3D Hardware States (always powered ON)
  const [potIndex, setPotIndex] = useState(0);
  const [relayClosed, setRelayClosed] = useState(true);
  const [soundMuted, setSoundMuted] = useState(false);

  // Functional Lab Gear States
  const [scopeModeIdx, setScopeModeIdx] = useState(0);
  const [psuIndex, setPsuIndex] = useState(1); // Default 5.00V
  const [dmmModeIdx, setDmmModeIdx] = useState(0);

  // Camera orbit tracking & reset pulse
  const [hasOrbited, setHasOrbited] = useState(false);
  const [resetTick, setResetTick] = useState(0);

  const handleSelect = useCallback((id) => {
    if (!id) {
      setSelectedId(null);
      setHoveredId(null);
      setHasOrbited(false);
      setResetTick((n) => n + 1);
      return;
    }
    setSelectedId(id);
    setHoveredId(null);
    if (id === 'writing') {
      soundEngine.playBotChirp();
    }
    soundEngine.playZoomWhoosh();
  }, []);

  const handleDeselect = useCallback(() => {
    setSelectedId(null);
    setHoveredId(null);
    setHasOrbited(false);
    setResetTick((n) => n + 1);
  }, []);

  const handleResetView = useCallback(() => {
    setHasOrbited(false);
    setResetTick((n) => n + 1);
  }, []);

  const handleRotatePot = useCallback(() => {
    soundEngine.playDialClick();
    setPotIndex((prev) => (prev + 1) % SKILL_CATEGORIES.length);
  }, []);

  const handleToggleRelay = useCallback(() => {
    soundEngine.playSwitchClick();
    setRelayClosed((prev) => {
      if (!prev) {
        soundEngine.playContinuityBeep();
      }
      return !prev;
    });
  }, []);

  const handleToggleSound = useCallback(() => {
    const nextMuted = soundEngine.toggleMute();
    setSoundMuted(nextMuted);
    if (!nextMuted) {
      soundEngine.playSwitchClick();
    }
  }, []);

  const handleCycleScope = useCallback(() => {
    setScopeModeIdx((prev) => (prev + 1) % OSCILLOSCOPE_MODES.length);
  }, []);

  const handleCyclePsu = useCallback(() => {
    setPsuIndex((prev) => (prev + 1) % PSU_VOLTAGES.length);
  }, []);

  const handleCycleDmmMode = useCallback(() => {
    setDmmModeIdx((prev) => (prev + 1) % DMM_MODES.length);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleDeselect();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleDeselect]);

  return (
    <main className="relative h-screen w-screen overflow-hidden">
      <CanvasErrorBoundary>
        <WorkbenchCanvas
          selectedId={selectedId}
          hoveredId={hoveredId}
          onHover={setHoveredId}
          onSelect={handleSelect}
          onDeselect={handleDeselect}
          potIndex={potIndex}
          onRotatePot={handleRotatePot}
          relayClosed={relayClosed}
          onToggleRelay={handleToggleRelay}
          resetTick={resetTick}
          onOrbitChange={setHasOrbited}
          onHoverSubLabel={setHoverSubLabel}
          scopeModeIdx={scopeModeIdx}
          onCycleScope={handleCycleScope}
          psuIndex={psuIndex}
          onCyclePsu={handleCyclePsu}
          dmmModeIdx={dmmModeIdx}
          onCycleDmmMode={handleCycleDmmMode}
        />
      </CanvasErrorBoundary>

      <WorkbenchHud
        selectedId={selectedId}
        hoveredId={hoveredId}
        hoverSubLabel={hoverSubLabel}
        onSelect={handleSelect}
        soundMuted={soundMuted}
        onToggleSound={handleToggleSound}
        potIndex={potIndex}
        relayClosed={relayClosed}
        psuIndex={psuIndex}
        hasOrbited={hasOrbited}
        onResetView={handleResetView}
      />

      <InfoDrawer
        selectedId={selectedId}
        onSelect={handleSelect}
        onClose={handleDeselect}
        potIndex={potIndex}
        onSelectPotIndex={setPotIndex}
        onRotatePot={handleRotatePot}
        relayClosed={relayClosed}
        onToggleRelay={handleToggleRelay}
      />
    </main>
  );
}
