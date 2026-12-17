import { useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Download,
  ExternalLink,
  RotateCw,
  ToggleLeft,
  ToggleRight,
  Cpu,
  GraduationCap,
  MapPin,
  FileText,
  Mail,
  Linkedin,
  Github,
  Users,
  HeartHandshake,
  Trophy,
  PackageOpen,
  Feather,
  BookOpen,
  Terminal,
  Wrench,
} from 'lucide-react';
import {
  ALL_PORTFOLIO_IDS,
  COMPONENT_META,
  PROFILE_DATA,
  PROJECTS_DATA,
  EDUCATION_DATA,
  SKILL_CATEGORIES,
  SKILLS_DATA,
  EXPERIENCE_DATA,
  MILESTONES_DATA,
  CONTACT_DATA,
  CLUBS_DATA,
  SOCIAL_SERVICE_DATA,
  SPORTS_DATA,
  TOOLKIT_DATA,
  WRITING_DATA,
  SOFTWARE_STARTUP_DATA,
  HARDWARE_STARTUP_DATA,
} from '../data/portfolioData';

export default function InfoDrawer({
  selectedId,
  onSelect,
  onClose,
  potIndex,
  onSelectPotIndex,
  onRotatePot,
  relayClosed,
  onToggleRelay,
}) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [literaryTab, setLiteraryTab] = useState('poems');

  if (!selectedId) return null;

  const meta = COMPONENT_META[selectedId];
  if (!meta) return null;

  const currentIdx = ALL_PORTFOLIO_IDS.indexOf(selectedId);
  const prevId =
    ALL_PORTFOLIO_IDS[(currentIdx - 1 + ALL_PORTFOLIO_IDS.length) % ALL_PORTFOLIO_IDS.length];
  const nextId = ALL_PORTFOLIO_IDS[(currentIdx + 1) % ALL_PORTFOLIO_IDS.length];

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_DATA.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  const t = {
    panel: 'bg-[#F5F2EB]/97 text-[#1F2225] border-[#D5CCB9]',
    headerBg: 'bg-[#ECE7DC] border-[#D5CCB9]',
    card: 'bg-[#FAF8F3] border-[#DDD5C5]',
    cardMuted: 'bg-[#EFEAE0] border-[#D5CCB9]',
    muted: 'text-[#55524B]',
    subtle: 'text-[#736E64]',
    pill: 'bg-[#EAE4D7] text-[#2D2B27] border-[#CFC5B2]',
    btnGhost: 'bg-[#FAF8F3] hover:bg-[#EFEAE0] text-[#1F2225] border-[#CFC5B2]',
    btnPrimary: 'bg-[#1F4E3D] hover:bg-[#27604B] text-[#F7F4ED]',
  };

  const activeSkillCat = SKILL_CATEGORIES[potIndex] || SKILL_CATEGORIES[0];
  const visibleSkillGroups =
    activeSkillCat.id === 'all'
      ? SKILLS_DATA
      : SKILLS_DATA.filter((g) => g.categoryId === activeSkillCat.id);

  return (
    <aside
      aria-label={`${meta.sectionTitle} details`}
      className={`fixed z-30 flex flex-col border shadow-2xl backdrop-blur-md
        bottom-0 left-0 right-0 h-[55vh] rounded-t-2xl animate-panel-mobile
        md:top-0 md:bottom-0 md:left-auto md:right-0 md:h-full md:w-[45%] md:max-w-[640px] md:rounded-none md:border-l md:border-t-0 md:animate-panel-desktop
        ${t.panel}`}
    >
      <div className="flex justify-center pt-2 md:hidden">
        <div className="h-1 w-10 rounded-full bg-[#C9C0AD]" />
      </div>

      {/* Top Navigation Header */}
      <div className={`flex items-center justify-between gap-3 border-b px-5 py-3.5 ${t.headerBg}`}>
        <button
          type="button"
          onClick={onClose}
          className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors cursor-pointer ${t.btnGhost}`}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back</span>
          <span className={`hidden sm:inline text-[10px] ${t.subtle}`}>[ESC]</span>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSelect(prevId)}
            title={`Previous (${COMPONENT_META[prevId].shortLabel})`}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors cursor-pointer ${t.btnGhost}`}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className={`px-2 font-mono text-[11px] font-medium ${t.muted}`}>
            {currentIdx + 1} / {ALL_PORTFOLIO_IDS.length}
          </span>
          <button
            type="button"
            onClick={() => onSelect(nextId)}
            title={`Next (${COMPONENT_META[nextId].shortLabel})`}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors cursor-pointer ${t.btnGhost}`}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Section Header Plaque */}
      <div className="border-b border-inherit px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="rounded px-2 py-0.5 font-mono text-[11px] font-bold tracking-wider"
            style={{ backgroundColor: meta.accent, color: meta.accentText }}
          >
            {meta.designator}
          </span>
          <span className={`font-mono text-[11px] uppercase tracking-wider ${t.subtle}`}>
            {meta.coord} · {meta.net}
          </span>
        </div>
        <h2 className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">{meta.sectionTitle}</h2>
        <p className={`mt-0.5 font-mono text-xs ${t.muted}`}>{meta.subtitle}</p>
      </div>

      {/* Scrollable Body Content */}
      <div className="workbench-scroll flex-1 overflow-y-auto px-5 py-5 sm:px-6">
        {/* 1. V_in — Profile & About */}
        {selectedId === 'vin' && (
          <div className="space-y-5">
            <div className={`flex items-center justify-between rounded-xl border p-3.5 ${t.cardMuted}`}>
              <div className="flex items-center gap-3">
                <span className="h-2.5 w-2.5 rounded-full bg-[#4E8F50]" />
                <div>
                  <p className="font-mono text-xs font-semibold">
                    V_IN BENCH RAIL: ALWAYS ON (9.02 V DC)
                  </p>
                  <p className={`text-xs ${t.muted}`}>
                    Continuous regulated bench feed powering the STM32, 16×2 LCD, and telemetry LEDs.
                  </p>
                </div>
              </div>
              <span className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${t.pill}`}>
                ACTIVE
              </span>
            </div>

            <div className={`rounded-xl border p-4 ${t.card}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold">{PROFILE_DATA.name}</h3>
                  <p className={`text-sm font-medium ${t.muted}`}>{PROFILE_DATA.headline}</p>
                </div>
                <span className={`rounded border px-2 py-0.5 font-mono text-[11px] font-semibold ${t.pill}`}>
                  {PROFILE_DATA.badge}
                </span>
              </div>
              <div className={`mt-3 flex flex-wrap items-center gap-4 text-xs ${t.muted}`}>
                <span className="inline-flex items-center gap-1.5">
                  <GraduationCap className="h-3.5 w-3.5" />
                  {PROFILE_DATA.institution}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" />
                  {PROFILE_DATA.location}
                </span>
              </div>
              <div className="mt-4 space-y-3 text-sm leading-relaxed">
                {PROFILE_DATA.bio.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <h4 className={`font-mono text-xs font-semibold uppercase tracking-wider ${t.subtle}`}>
                Core Engineering Focus
              </h4>
              {PROFILE_DATA.focusAreas.map((area) => (
                <div key={area.label} className={`rounded-xl border p-3.5 ${t.card}`}>
                  <p className="text-sm font-semibold">{area.label}</p>
                  <p className={`mt-1 text-xs leading-relaxed ${t.muted}`}>{area.detail}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. U1 — Flagship Projects */}
        {selectedId === 'u1' && (
          <div className="space-y-4">
            {PROJECTS_DATA.map((project) => (
              <article key={project.id} className={`rounded-xl border p-4 ${t.card}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`font-mono text-[11px] font-semibold ${t.subtle}`}>
                    {project.code} · {project.pin}
                  </span>
                  <span className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${t.pill}`}>
                    {project.status}
                  </span>
                </div>

                <h3 className="mt-2 text-base font-bold leading-snug">{project.title}</h3>
                <p className={`font-mono text-[11px] ${t.muted}`}>{project.category}</p>
                <p className="mt-2.5 text-sm leading-relaxed">{project.summary}</p>

                <ul className={`mt-3 space-y-1.5 text-xs leading-relaxed ${t.muted}`}>
                  {project.highlights.map((item, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C9963B]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-inherit pt-2">
                  <div className="flex flex-wrap gap-1.5">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className={`rounded border px-2 py-0.5 font-mono text-[10px] font-medium ${t.pill}`}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={`inline-flex items-center gap-1 font-mono text-[11px] font-semibold underline-offset-4 hover:underline ${t.muted}`}
                  >
                    <span>GitHub</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* 3. DISP1 — Education & Coursework */}
        {selectedId === 'disp1' && (
          <div className="space-y-5">
            <div className={`rounded-xl border p-4 ${t.card}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className={`font-mono text-[11px] font-semibold uppercase tracking-wider ${t.subtle}`}>
                    Undergraduate Degree
                  </span>
                  <h3 className="mt-1 text-lg font-bold">{EDUCATION_DATA.institution}</h3>
                  <p className="text-sm font-medium">
                    {EDUCATION_DATA.degree} — {EDUCATION_DATA.major}
                  </p>
                  <p className={`mt-1 text-xs ${t.muted}`}>{EDUCATION_DATA.location}</p>
                </div>
                <div className="rounded-lg border border-[#4F6D34]/40 bg-[#5B7A3A] px-2.5 py-1.5 font-mono text-[10px] font-bold leading-tight text-[#16220D] shadow-inner">
                  <div>{EDUCATION_DATA.lcdLine1}</div>
                  <div>{EDUCATION_DATA.lcdLine2}</div>
                </div>
              </div>
              <p className={`mt-3 text-sm leading-relaxed ${t.muted}`}>{EDUCATION_DATA.overview}</p>
            </div>

            <div className="space-y-2.5">
              <h4 className={`font-mono text-xs font-semibold uppercase tracking-wider ${t.subtle}`}>
                Core EEE Coursework
              </h4>
              {EDUCATION_DATA.coursework.map((course) => (
                <div key={course.code} className={`rounded-xl border p-3.5 ${t.card}`}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold">{course.name}</p>
                    <span className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${t.pill}`}>
                      {course.code}
                    </span>
                  </div>
                  <p className={`mt-1 text-xs leading-relaxed ${t.muted}`}>{course.focus}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. R1–R4 + POT1 — Technical Skills */}
        {selectedId === 'skills' && (
          <div className="space-y-5">
            <div className={`rounded-xl border p-3.5 ${t.cardMuted}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-xs font-semibold">
                    POT1 ROTARY FILTER: {activeSkillCat.potReading} kΩ ({activeSkillCat.label})
                  </p>
                  <p className={`text-xs ${t.muted}`}>
                    Click the 3D potentiometer knob or choose a tap below to filter categories.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onRotatePot}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold cursor-pointer ${t.btnGhost}`}
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  <span>Turn Knob</span>
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {SKILL_CATEGORIES.map((cat, idx) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onSelectPotIndex(idx)}
                    className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors cursor-pointer ${
                      potIndex === idx ? t.btnPrimary : t.btnGhost
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {visibleSkillGroups.map((group) => (
              <div key={group.categoryId} className="space-y-2.5">
                <div>
                  <span className={`font-mono text-[11px] font-semibold ${t.subtle}`}>{group.code}</span>
                  <h3 className="text-base font-bold">{group.title}</h3>
                  <p className={`text-xs ${t.muted}`}>{group.description}</p>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {group.items.map((skill) => (
                    <div key={skill.name} className={`rounded-xl border p-3 ${t.card}`}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold">{skill.name}</span>
                        <span className={`font-mono text-[10px] ${t.subtle}`}>{skill.band}</span>
                      </div>
                      <p className={`mt-1 text-xs leading-relaxed ${t.muted}`}>{skill.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 5. SW1 — Experience & Leadership */}
        {selectedId === 'sw1' && (
          <div className="space-y-4">
            <div className={`flex items-center justify-between rounded-xl border p-3.5 ${t.cardMuted}`}>
              <div>
                <p className="font-mono text-xs font-semibold">
                  SW1 RELAY LEVER: {relayClosed ? 'CLOSED (0.02 Ω)' : 'OPEN (OL MΩ)'}
                </p>
                <p className={`text-xs ${t.muted}`}>
                  Flip the physical toggle lever in 3D or right here to test continuity.
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleRelay}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold cursor-pointer ${
                  relayClosed ? t.btnPrimary : t.btnGhost
                }`}
              >
                {relayClosed ? <ToggleRight className="h-4 w-4" /> : <ToggleLeft className="h-4 w-4" />}
                <span>Flip Lever</span>
              </button>
            </div>

            {EXPERIENCE_DATA.map((exp) => (
              <div key={exp.id} className={`rounded-xl border p-4 ${t.card}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${t.pill}`}>
                    {exp.state}
                  </span>
                  <span className={`font-mono text-[11px] ${t.subtle}`}>
                    {exp.period} · {exp.location}
                  </span>
                </div>
                <h3 className="mt-2 text-base font-bold">{exp.role}</h3>
                <p className={`text-xs font-semibold ${t.muted}`}>{exp.organization}</p>
                <p className="mt-2 text-sm leading-relaxed">{exp.summary}</p>
                <ul className={`mt-3 space-y-1.5 text-xs leading-relaxed ${t.muted}`}>
                  {exp.highlights.map((item, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B5946]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {/* 6. C1–C2 — Contact & Social Links */}
        {selectedId === 'c1c2' && (
          <div className="space-y-4">
            <div className={`rounded-xl border p-4 ${t.card}`}>
              <p className="text-sm leading-relaxed">{CONTACT_DATA.availability}</p>
            </div>

            <div className={`rounded-xl border p-4 ${t.card}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-[#2F5D73]" />
                  <div>
                    <p className="font-mono text-xs font-semibold">EMAIL ADDRESS</p>
                    <p className="text-sm font-medium">{CONTACT_DATA.email}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold cursor-pointer ${t.btnGhost}`}
                >
                  {copiedEmail ? <Check className="h-3.5 w-3.5 text-[#4F8F54]" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedEmail ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>
              <p className={`mt-2 font-mono text-[11px] ${t.subtle}`}>{CONTACT_DATA.emailPlaceholderNote}</p>
            </div>

            <a
              href={CONTACT_DATA.linkedin}
              target="_blank"
              rel="noreferrer"
              className={`flex items-center justify-between rounded-xl border p-4 transition-colors ${t.card} hover:border-[#2F5D73]`}
            >
              <div className="flex items-center gap-3">
                <Linkedin className="h-5 w-5 text-[#2F5D73]" />
                <div>
                  <p className="text-sm font-bold">LinkedIn</p>
                  <p className={`font-mono text-xs ${t.muted}`}>linkedin.com/in/kundan-agarwal-outreach</p>
                </div>
              </div>
              <ExternalLink className={`h-4 w-4 ${t.subtle}`} />
            </a>

            <a
              href={CONTACT_DATA.github}
              target="_blank"
              rel="noreferrer"
              className={`flex items-center justify-between rounded-xl border p-4 transition-colors ${t.card} hover:border-[#2F5D73]`}
            >
              <div className="flex items-center gap-3">
                <Github className="h-5 w-5" />
                <div>
                  <p className="text-sm font-bold">GitHub</p>
                  <p className={`font-mono text-xs ${t.muted}`}>
                    {CONTACT_DATA.github.replace(/^https?:\/\//, '')}
                  </p>
                </div>
              </div>
              <ExternalLink className={`h-4 w-4 ${t.subtle}`} />
            </a>
          </div>
        )}

        {/* 7. LED1–LED3 — Hackathons & Milestones */}
        {selectedId === 'leds' && (
          <div className="space-y-4">
            {MILESTONES_DATA.map((ms) => (
              <article key={ms.id} className={`rounded-xl border p-4 ${t.card}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: ms.ledColor }}
                    />
                    <span className={`font-mono text-[11px] font-semibold ${t.subtle}`}>
                      {ms.ledName} · {ms.code}
                    </span>
                  </div>
                  <span className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${t.pill}`}>
                    {ms.kind}
                  </span>
                </div>

                <h3 className="mt-2 text-base font-bold">{ms.title}</h3>
                <p className="mt-2 text-sm leading-relaxed">{ms.summary}</p>

                <ul className={`mt-3 space-y-1.5 text-xs leading-relaxed ${t.muted}`}>
                  {ms.details.map((d, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B8523A]" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {ms.tags.map((tag) => (
                    <span key={tag} className={`rounded border px-2 py-0.5 font-mono text-[10px] ${t.pill}`}>
                      {tag}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}

        {/* 8. J1 — Resume & Quick Actions */}
        {selectedId === 'j1' && (
          <div className="space-y-4">
            <div className={`rounded-xl border p-4 ${t.card}`}>
              <div className="flex items-start gap-3">
                <FileText className="mt-0.5 h-5 w-5 text-[#7A2E3A]" />
                <div className="flex-1">
                  <h3 className="text-base font-bold">Curriculum Vitae / Resume</h3>
                  <p className={`mt-1 text-xs leading-relaxed ${t.muted}`}>
                    Download Kundan Agarwal&apos;s EEE resume covering B.M.S. College of Engineering coursework, EV &amp; protection hardware builds, and simulation work.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <a
                      href={CONTACT_DATA.resumeUrl}
                      download={CONTACT_DATA.resumeFileName}
                      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 font-mono text-xs font-semibold transition-colors ${t.btnPrimary}`}
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download Resume (PDF)</span>
                    </a>
                    <a
                      href={CONTACT_DATA.resumeUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 font-mono text-xs font-semibold ${t.btnGhost}`}
                    >
                      <span>Open Preview</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className={`rounded-xl border p-4 ${t.card}`}>
              <p className={`font-mono text-[11px] font-semibold uppercase tracking-wider ${t.subtle}`}>
                Quick-Copy &amp; Profiles
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 font-mono text-xs font-semibold cursor-pointer ${t.btnGhost}`}
                >
                  {copiedEmail ? <Check className="h-3.5 w-3.5 text-[#4F8F54]" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedEmail ? 'Email Copied!' : `Copy ${CONTACT_DATA.email}`}</span>
                </button>
                <a
                  href={CONTACT_DATA.github}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 font-mono text-xs font-semibold ${t.btnGhost}`}
                >
                  <Github className="h-3.5 w-3.5" />
                  <span>GitHub</span>
                </a>
                <a
                  href={CONTACT_DATA.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 font-mono text-xs font-semibold ${t.btnGhost}`}
                >
                  <Linkedin className="h-3.5 w-3.5" />
                  <span>LinkedIn</span>
                </a>
              </div>
            </div>

            <div className={`rounded-xl border p-3.5 ${t.cardMuted}`}>
              <div className="flex items-center gap-2 font-mono text-xs font-semibold">
                <Cpu className="h-3.5 w-3.5" />
                <span>WORKBENCH NAVIGATION</span>
              </div>
              <p className={`mt-1.5 text-xs leading-relaxed ${t.muted}`}>
                Use the bottom navigation tabs or press <kbd className="font-mono font-semibold">ESC</kbd> anytime to return to free workbench orbit.
              </p>
            </div>
          </div>
        )}

        {/* SOFTWARE STARTUP — Engineering Laptop */}
        {selectedId === 'softwareStartup' && (
          <div className="space-y-4">
            <div className={`rounded-xl border p-4 ${t.card}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold ${t.subtle}`}>
                  <Terminal className="h-3.5 w-3.5 text-[#3B5263]" />
                  {SOFTWARE_STARTUP_DATA.badge}
                </span>
              </div>
              <h3 className="mt-2 text-lg font-bold leading-snug">{SOFTWARE_STARTUP_DATA.name}</h3>
              <p className="mt-0.5 font-mono text-xs font-semibold text-[#3B5263]">
                {SOFTWARE_STARTUP_DATA.role}
              </p>
              <p className="mt-3 text-sm font-medium leading-relaxed">{SOFTWARE_STARTUP_DATA.mission}</p>
              <p className={`mt-2 text-xs leading-relaxed ${t.muted}`}>{SOFTWARE_STARTUP_DATA.overview}</p>
            </div>

            <div className={`rounded-xl border p-4 ${t.cardMuted}`}>
              <h4 className={`font-mono text-[11px] font-semibold uppercase tracking-wider ${t.subtle}`}>
                Architecture & Automation Highlights
              </h4>
              <ul className="mt-2.5 space-y-2 text-xs leading-relaxed">
                {SOFTWARE_STARTUP_DATA.highlights.map((h, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B5263]" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className={`font-mono text-[11px] font-semibold uppercase tracking-wider ${t.subtle}`}>
                Tech Stack
              </h4>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {SOFTWARE_STARTUP_DATA.stack.map((tech) => (
                  <span key={tech} className={`rounded border px-2 py-0.5 font-mono text-[11px] ${t.pill}`}>
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {SOFTWARE_STARTUP_DATA.links.map((lk) => (
                <a
                  key={lk.label}
                  href={lk.url}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold ${t.btnGhost}`}
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>{lk.label}</span>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* HARDWARE STARTUP — 4-DOF Robotic Arm */}
        {selectedId === 'hardwareStartup' && (
          <div className="space-y-4">
            <div className={`rounded-xl border p-4 ${t.card}`}>
              <span className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold ${t.subtle}`}>
                <Wrench className="h-3.5 w-3.5 text-[#425947]" />
                {HARDWARE_STARTUP_DATA.badge}
              </span>
              <h3 className="mt-2 text-lg font-bold leading-snug">{HARDWARE_STARTUP_DATA.name}</h3>
              <p className="mt-0.5 font-mono text-xs font-semibold text-[#425947]">
                {HARDWARE_STARTUP_DATA.role}
              </p>
              <p className="mt-3 text-sm font-medium leading-relaxed">{HARDWARE_STARTUP_DATA.mission}</p>
              <p className={`mt-2 text-xs leading-relaxed ${t.muted}`}>{HARDWARE_STARTUP_DATA.overview}</p>
            </div>

            <div className="space-y-2.5">
              <h4 className={`font-mono text-[11px] font-semibold uppercase tracking-wider ${t.subtle}`}>
                Benchtop Prototypes & Builds
              </h4>
              {HARDWARE_STARTUP_DATA.prototypes.map((proto) => (
                <article key={proto.code} className={`rounded-xl border p-3.5 ${t.card}`}>
                  <span className={`font-mono text-[10px] font-bold tracking-wider ${t.subtle}`}>
                    {proto.code}
                  </span>
                  <h5 className="mt-1 text-sm font-bold">{proto.title}</h5>
                  <p className={`mt-1 text-xs leading-relaxed ${t.muted}`}>{proto.detail}</p>
                </article>
              ))}
            </div>

            <div>
              <h4 className={`font-mono text-[11px] font-semibold uppercase tracking-wider ${t.subtle}`}>
                Hardware Stack
              </h4>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {HARDWARE_STARTUP_DATA.stack.map((tech) => (
                  <span key={tech} className={`rounded border px-2 py-0.5 font-mono text-[11px] ${t.pill}`}>
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {HARDWARE_STARTUP_DATA.links.map((lk) => (
                <a
                  key={lk.label}
                  href={lk.url}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold ${t.btnGhost}`}
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>{lk.label}</span>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* 9. CLUBS — Open Engineering Notebook */}
        {selectedId === 'clubs' && (
          <div className="space-y-4">
            <div className={`flex items-start gap-3 rounded-xl border p-4 ${t.cardMuted}`}>
              <Users className="mt-0.5 h-5 w-5 shrink-0 text-[#8B5E34]" />
              <p className="text-sm leading-relaxed">{CLUBS_DATA.intro}</p>
            </div>

            {CLUBS_DATA.entries.map((entry) => (
              <article key={entry.id} className={`rounded-xl border p-4 ${t.card}`}>
                <span className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${t.pill}`}>
                  {entry.tag}
                </span>
                <h3 className="mt-2 text-base font-bold">{entry.title}</h3>
                <p className={`text-xs font-semibold ${t.muted}`}>{entry.org}</p>
                <p className="mt-2 text-sm leading-relaxed">{entry.summary}</p>
                <ul className={`mt-3 space-y-1.5 text-xs leading-relaxed ${t.muted}`}>
                  {entry.bullets.map((b, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8B5E34]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )}

        {/* 10. SOCIAL — Sticky Notes Cluster */}
        {selectedId === 'social' && (
          <div className="space-y-4">
            <div className={`flex items-start gap-3 rounded-xl border p-4 ${t.cardMuted}`}>
              <HeartHandshake className="mt-0.5 h-5 w-5 shrink-0 text-[#5B7048]" />
              <p className="text-sm leading-relaxed">{SOCIAL_SERVICE_DATA.intro}</p>
            </div>

            {SOCIAL_SERVICE_DATA.initiatives.map((item) => (
              <article key={item.id} className={`rounded-xl border p-4 ${t.card}`}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-sm border border-black/15"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className={`font-mono text-[11px] font-semibold ${t.subtle}`}>{item.label}</span>
                  </div>
                  <span className={`font-mono text-[11px] ${t.subtle}`}>{item.period}</span>
                </div>
                <h3 className="mt-2 text-base font-bold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed">{item.summary}</p>
                <ul className={`mt-3 space-y-1.5 text-xs leading-relaxed ${t.muted}`}>
                  {item.impact.map((pt, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#5B7048]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )}

        {/* 11. SPORTS — Ceramic Coffee Mug */}
        {selectedId === 'sports' && (
          <div className="space-y-4">
            <div className={`flex items-start gap-3 rounded-xl border p-4 ${t.cardMuted}`}>
              <Trophy className="mt-0.5 h-5 w-5 shrink-0 text-[#7A2E3A]" />
              <p className="text-sm leading-relaxed">{SPORTS_DATA.intro}</p>
            </div>

            {SPORTS_DATA.activities.map((act) => (
              <article key={act.id} className={`rounded-xl border p-4 ${t.card}`}>
                <span className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${t.pill}`}>
                  {act.badge}
                </span>
                <h3 className="mt-2 text-base font-bold">{act.title}</h3>
                <p className="mt-2 text-sm leading-relaxed">{act.summary}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {act.tags.map((tag) => (
                    <span key={tag} className={`rounded border px-2 py-0.5 font-mono text-[10px] ${t.pill}`}>
                      {tag}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}

        {/* 12. TOOLKIT — Clear-Lid Organizer Box */}
        {selectedId === 'toolkit' && (
          <div className="space-y-4">
            <div className={`flex items-start gap-3 rounded-xl border p-4 ${t.cardMuted}`}>
              <PackageOpen className="mt-0.5 h-5 w-5 shrink-0 text-[#3B5263]" />
              <p className="text-sm leading-relaxed">{TOOLKIT_DATA.intro}</p>
            </div>

            {TOOLKIT_DATA.categories.map((cat) => (
              <div key={cat.id} className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold">{cat.title}</h3>
                  <span className={`font-mono text-[11px] font-semibold ${t.subtle}`}>{cat.bay}</span>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {cat.items.map((item) => (
                    <div key={item.name} className={`rounded-xl border p-3 ${t.card}`}>
                      <p className="text-sm font-bold">{item.name}</p>
                      <p className={`mt-0.5 font-mono text-[11px] ${t.muted}`}>{item.spec}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 13. WRITING — Literary Corner via Roaming DIY Hardware Bot */}
        {selectedId === 'writing' && (
          <div className="space-y-5">
            <div className={`flex items-start gap-3 rounded-xl border p-4 ${t.cardMuted}`}>
              <Feather className="mt-0.5 h-5 w-5 shrink-0 text-[#425947]" />
              <p className="font-serif-literary text-[15px] leading-relaxed">{WRITING_DATA.intro}</p>
            </div>

            {/* Poetry / Short Stories Tabs */}
            <div className={`inline-flex rounded-xl border p-1 ${t.cardMuted}`}>
              <button
                type="button"
                onClick={() => setLiteraryTab('poems')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 font-mono text-xs font-semibold transition-colors cursor-pointer ${
                  literaryTab === 'poems' ? t.btnPrimary : t.muted
                }`}
              >
                <Feather className="h-3.5 w-3.5" />
                <span>Poetry</span>
              </button>
              <button
                type="button"
                onClick={() => setLiteraryTab('stories')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 font-mono text-xs font-semibold transition-colors cursor-pointer ${
                  literaryTab === 'stories' ? t.btnPrimary : t.muted
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Short Stories</span>
              </button>
            </div>

            {literaryTab === 'poems' ? (
              <div className="space-y-4">
                {WRITING_DATA.poems.map((poem) => (
                  <article key={poem.id} className={`rounded-xl border p-5 ${t.card}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={`font-mono text-[10px] font-semibold tracking-wider ${t.subtle}`}>
                        {poem.date}
                      </span>
                      <span className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${t.pill}`}>
                        {poem.tag}
                      </span>
                    </div>
                    <h3 className="mt-2 font-mono text-base font-bold tracking-tight">{poem.title}</h3>
                    <div className="mt-4 space-y-4 font-serif-literary text-[15px] leading-relaxed">
                      {poem.stanzas.map((stanza, idx) => (
                        <p key={idx} className="whitespace-pre-line">
                          {stanza}
                        </p>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {WRITING_DATA.shortStories.map((story) => (
                  <article key={story.id} className={`rounded-xl border p-5 ${t.card}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={`font-mono text-[10px] font-semibold tracking-wider ${t.subtle}`}>
                        {story.date}
                      </span>
                      <span className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${t.pill}`}>
                        {story.readTime}
                      </span>
                    </div>
                    <h3 className="mt-2 font-mono text-base font-bold tracking-tight">{story.title}</h3>
                    <p className={`mt-1 font-serif-literary text-xs italic ${t.muted}`}>{story.excerpt}</p>
                    <div className="mt-4 space-y-3.5 font-serif-literary text-[15px] leading-relaxed">
                      {story.paragraphs.map((para, idx) => (
                        <p key={idx}>{para}</p>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
