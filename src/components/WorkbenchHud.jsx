import { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import {
  BENCH_META,
  PERFBOARD_IDS,
  WORKBENCH_IDS,
  COMPONENT_META,
  SKILL_CATEGORIES,
  PSU_VOLTAGES,
} from '../data/portfolioData';

export default function WorkbenchHud({
  selectedId,
  hoveredId,
  hoverSubLabel,
  onSelect,
  soundMuted,
  onToggleSound,
  potIndex,
  relayClosed,
  psuIndex,
  hasOrbited,
  onResetView,
}) {
  const [navTab, setNavTab] = useState('perfboard');
  const [navCollapsed, setNavCollapsed] = useState(false);

  useEffect(() => {
    if (!selectedId) return;
    if (WORKBENCH_IDS.includes(selectedId)) {
      setNavTab('workbench');
    } else if (PERFBOARD_IDS.includes(selectedId)) {
      setNavTab('perfboard');
    }
  }, [selectedId]);

  const activeId = hoveredId || selectedId;
  const psuObj = PSU_VOLTAGES[psuIndex] || PSU_VOLTAGES[1];

  const getMeterSummary = () => {
    if (!activeId || !COMPONENT_META[activeId]?.meterReading) {
      return `PSU ${psuObj.label}V · DMM 9.02 V`;
    }
    if (activeId === 'skills') {
      const pot = SKILL_CATEGORIES[potIndex] || SKILL_CATEGORIES[0];
      return `${pot.potReading} kΩ // POT1`;
    }
    if (activeId === 'sw1') {
      return relayClosed ? '0.02 Ω // SW1 CLOSED' : 'OL MΩ // SW1 OPEN';
    }
    const r = COMPONENT_META[activeId].meterReading.poweredOn;
    return `${r.value} ${r.unit} // ${COMPONENT_META[activeId].designator}`;
  };

  const surface = 'bg-[#1D1A16]/88 text-[#EFECE4] border-[#38322B]';
  const mutedText = 'text-[#A8A095]';
  const activeTabIds = navTab === 'perfboard' ? PERFBOARD_IDS : WORKBENCH_IDS;

  return (
    <div className="pointer-events-none fixed inset-0 z-20">
      {/* Minimal Top-Left HUD: Nameplate + Interaction Hint */}
      <div className="pointer-events-auto absolute top-3.5 left-3.5 sm:top-4 sm:left-4">
        <div className={`rounded-xl border px-3.5 py-2.5 shadow-md backdrop-blur-md ${surface}`}>
          <h1 className="font-mono text-xs font-bold tracking-wider sm:text-[13px]">
            {BENCH_META.title}
          </h1>
          <p className={`mt-0.5 text-[11px] font-medium ${mutedText}`}>
            {BENCH_META.hint}
          </p>
        </div>
      </div>

      {/* Top-Right Sound Toggle + Reset View */}
      <div
        className={`pointer-events-auto absolute top-3.5 right-3.5 flex items-center gap-2 sm:top-4 ${
          selectedId ? 'hidden md:flex md:right-[calc(min(45vw,640px)+1rem)]' : 'flex sm:right-4'
        }`}
      >
        {hasOrbited && !selectedId && (
          <button
            type="button"
            onClick={onResetView}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-semibold shadow-md backdrop-blur-md transition-colors cursor-pointer ${surface}`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset View</span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleSound}
          title={soundMuted ? 'Unmute procedural lab audio' : 'Mute procedural lab audio'}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-semibold shadow-md backdrop-blur-md transition-colors cursor-pointer ${surface}`}
        >
          {soundMuted ? (
            <>
              <VolumeX className="h-3.5 w-3.5 text-[#C25D5F]" />
              <span className="hidden sm:inline">Muted</span>
            </>
          ) : (
            <>
              <Volume2 className="h-3.5 w-3.5 text-[#6FB474]" />
              <span className="hidden sm:inline">Sound On</span>
            </>
          )}
        </button>
      </div>

      {/* Sleek Collapsible Bottom Navigation Bar (Perfboard & Workbench Tabs) */}
      <div
        className={`pointer-events-auto absolute bottom-3.5 left-3.5 right-3.5 sm:bottom-4 sm:left-4 sm:right-auto ${
          selectedId ? 'hidden' : 'block'
        }`}
      >
        <div
          className={`inline-flex max-w-full flex-col gap-1.5 rounded-xl border p-2 shadow-lg backdrop-blur-md ${surface}`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setNavTab('perfboard');
                  setNavCollapsed(false);
                }}
                className={`rounded-lg px-2.5 py-1 font-mono text-[11px] font-bold tracking-wide transition-colors cursor-pointer ${
                  navTab === 'perfboard'
                    ? 'bg-[#322C24] text-[#F5F1E8]'
                    : `${mutedText} hover:opacity-85`
                }`}
              >
                Perfboard
              </button>
              <button
                type="button"
                onClick={() => {
                  setNavTab('workbench');
                  setNavCollapsed(false);
                }}
                className={`rounded-lg px-2.5 py-1 font-mono text-[11px] font-bold tracking-wide transition-colors cursor-pointer ${
                  navTab === 'workbench'
                    ? 'bg-[#322C24] text-[#F5F1E8]'
                    : `${mutedText} hover:opacity-85`
                }`}
              >
                Workbench
              </button>
            </div>

            <button
              type="button"
              onClick={() => setNavCollapsed((c) => !c)}
              title={navCollapsed ? 'Expand navigation bar' : 'Collapse navigation bar'}
              className={`inline-flex items-center gap-1 rounded-md px-1.5 py-1 font-mono text-[10px] font-semibold transition-colors cursor-pointer ${mutedText} hover:opacity-90`}
            >
              <span>{navCollapsed ? 'Show' : 'Hide'}</span>
              {navCollapsed ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          </div>

          {!navCollapsed && (
            <div className="flex max-w-[90vw] flex-wrap items-center gap-1 sm:max-w-[70vw]">
              {activeTabIds.map((id) => {
                const meta = COMPONENT_META[id];
                const isSelected = selectedId === id;
                const isHovered = hoveredId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSelect(isSelected ? null : id)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-mono text-[11px] font-semibold transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#C9963B] text-[#181A1D]'
                        : isHovered
                          ? 'bg-[#2E2922] text-[#F5F1E8]'
                          : 'text-[#D6CFC5] hover:bg-[#2A251F]'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: isSelected ? '#181A1D' : meta.accent }}
                    />
                    <span>{meta.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Live Instrument Status Pill */}
      <div
        className={`pointer-events-none absolute bottom-4 hidden flex-col items-end lg:flex ${
          selectedId ? 'right-[calc(min(45vw,640px)+1rem)]' : 'right-4'
        }`}
      >
        <div className={`rounded-xl border px-3 py-2 text-right shadow-md backdrop-blur-md ${surface}`}>
          <div className="font-mono text-[11px] font-bold tracking-wide">
            {hoverSubLabel ? `${getMeterSummary()} · ${hoverSubLabel}` : getMeterSummary()}
          </div>
          {!selectedId && (
            <div className={`mt-0.5 font-mono text-[10px] ${mutedText}`}>
              360° orbit · Right-drag pan · Scroll zoom
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
