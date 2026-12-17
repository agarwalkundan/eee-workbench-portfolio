/**
 * Portfolio & Workbench Data — Kundan Agarwal
 * -------------------------------------------
 * Modular data source for all 8 perfboard components, 4 portfolio-linked desk items
 * (Clubs, Social Service, Sports, Toolkit), and functional lab gear states.
 */

export const BENCH_META = {
  boardCode: 'KA-EEE-WB01',
  revision: 'REV 3.0',
  owner: 'Kundan Agarwal',
  title: 'KUNDAN AGARWAL // EEE WORKBENCH',
  hint: 'Drag to orbit · Click any component or tool to interact.',
  degree: 'B.E. Electrical & Electronics Engineering',
  institution: 'B.M.S. College of Engineering, Bengaluru',
  location: 'Bengaluru, India',
  copyright: '© 2026 Kundan Agarwal',
};

export const PERFBOARD_IDS = ['vin', 'u1', 'disp1', 'skills', 'sw1', 'c1c2', 'leds', 'j1'];
export const WORKBENCH_IDS = [
  'softwareStartup',
  'hardwareStartup',
  'writing',
  'clubs',
  'social',
  'sports',
  'toolkit',
];
export const ALL_PORTFOLIO_IDS = [...PERFBOARD_IDS, ...WORKBENCH_IDS];

export const COMPONENT_META = {
  // --- 8 Perfboard Components ---
  vin: {
    id: 'vin',
    group: 'perfboard',
    designator: 'V_in',
    shortLabel: 'Profile',
    hudTag: 'V_in — PROFILE & ABOUT',
    sectionTitle: 'Profile & About',
    subtitle: '9V DC Power Rail & Board Switch',
    coord: 'A2–D5',
    net: 'PWR_9V -> VCC_REG',
    accent: '#7A2E3A',
    accentText: '#FBF7F0',
    meterReading: {
      poweredOn: { value: '9.02', unit: 'V DC', mode: 'V_DC', sub: 'BATT // V_IN' },
      poweredOff: { value: '0.00', unit: 'V DC', mode: 'V_DC', sub: 'PWR // OFF' },
    },
  },
  u1: {
    id: 'u1',
    group: 'perfboard',
    designator: 'U1',
    shortLabel: 'Projects',
    hudTag: 'U1 — PROJECTS',
    sectionTitle: 'Flagship Projects',
    subtitle: 'STM32F407 // Central Embedded Controller',
    coord: 'C9–G12',
    net: 'CORE_MCU // 3V3',
    accent: '#232528',
    accentText: '#F5EFE6',
    meterReading: {
      poweredOn: { value: '3.30', unit: 'V DC', mode: 'V_DC', sub: 'U1 // VDD_3V3' },
      poweredOff: { value: '0.00', unit: 'V DC', mode: 'V_DC', sub: 'U1 // UNPOWERED' },
    },
  },
  disp1: {
    id: 'disp1',
    group: 'perfboard',
    designator: 'DISP1',
    shortLabel: 'Education',
    hudTag: 'DISP1 — EDUCATION',
    sectionTitle: 'Education & Coursework',
    subtitle: '16x2 Character LCD Module',
    coord: 'A13–D20',
    net: 'LCD_BUS // 5V0',
    accent: '#4F6D34',
    accentText: '#F7F5EE',
    meterReading: {
      poweredOn: { value: '5.00', unit: 'V DC', mode: 'V_DC', sub: 'DISP1 // V_LCD' },
      poweredOff: { value: '0.00', unit: 'V DC', mode: 'V_DC', sub: 'DISP1 // BLANK' },
    },
  },
  skills: {
    id: 'skills',
    group: 'perfboard',
    designator: 'R1–R4',
    shortLabel: 'Skills',
    hudTag: 'R1–R4 / POT1 — SKILLS',
    sectionTitle: 'Technical Skills',
    subtitle: 'Precision Resistor Bank & Rotary Pot',
    coord: 'G2–J7',
    net: 'ADC_DIV // POT1',
    accent: '#9A6B32',
    accentText: '#FBF7F0',
    meterReading: {
      poweredOn: { value: '10.0', unit: 'kΩ', mode: 'OHM', sub: 'POT1 // IMPEDANCE' },
      poweredOff: { value: '10.0', unit: 'kΩ', mode: 'OHM', sub: 'PASSIVE // R_BANK' },
    },
  },
  sw1: {
    id: 'sw1',
    group: 'perfboard',
    designator: 'SW1',
    shortLabel: 'Experience',
    hudTag: 'SW1 — EXPERIENCE',
    sectionTitle: 'Experience & Leadership',
    subtitle: 'SPDT Relay / Toggle Switch Module',
    coord: 'E14–G16',
    net: 'CTRL_RELAY // NO-COM',
    accent: '#3B5946',
    accentText: '#F7F4ED',
    meterReading: {
      poweredOn: { value: '0.02', unit: 'Ω', mode: 'CONT', sub: 'SW1 // CLOSED' },
      poweredOff: { value: '0.02', unit: 'Ω', mode: 'CONT', sub: 'SW1 // CONTINUITY' },
    },
  },
  c1c2: {
    id: 'c1c2',
    group: 'perfboard',
    designator: 'C1–C2',
    shortLabel: 'Contact',
    hudTag: 'C1–C2 — CONTACT & LINKS',
    sectionTitle: 'Contact & Social Links',
    subtitle: '470µF / 100µF Decoupling Bank',
    coord: 'H9–J12',
    net: 'DC_BUS // FILTER',
    accent: '#2F5D73',
    accentText: '#F7F4ED',
    meterReading: {
      poweredOn: { value: '470', unit: 'µF', mode: 'CAP', sub: 'C1 // ELECTROLYTIC' },
      poweredOff: { value: '470', unit: 'µF', mode: 'CAP', sub: 'C1 // CAPACITANCE' },
    },
  },
  leds: {
    id: 'leds',
    group: 'perfboard',
    designator: 'LED1–3',
    shortLabel: 'Milestones',
    hudTag: 'LED1–3 — HACKATHONS & MILESTONES',
    sectionTitle: 'Hackathons & Milestones',
    subtitle: 'Status Indicator Array + Ballast R',
    coord: 'G13–J17',
    net: 'GPIO_STAT // 2V0',
    accent: '#B8523A',
    accentText: '#FBF7F0',
    meterReading: {
      poweredOn: { value: '2.04', unit: 'V f', mode: 'V_DC', sub: 'LED1–3 // FWD' },
      poweredOff: { value: '0.00', unit: 'V f', mode: 'V_DC', sub: 'LED1–3 // DARK' },
    },
  },
  j1: {
    id: 'j1',
    group: 'perfboard',
    designator: 'J1',
    shortLabel: 'Resume',
    hudTag: 'J1 — RESUME & ACTIONS',
    sectionTitle: 'Resume & Quick Actions',
    subtitle: '2x5 Gold Header & Jumper Shunt',
    coord: 'E18–J20',
    net: 'SWD_UART // IO_PORT',
    accent: '#2B2E33',
    accentText: '#F5EFE6',
    meterReading: {
      poweredOn: { value: '0.01', unit: 'Ω', mode: 'CONT', sub: 'J1 // SHUNT_P1-2' },
      poweredOff: { value: '0.01', unit: 'Ω', mode: 'CONT', sub: 'J1 // SHUNT_OK' },
    },
  },

  // --- 7 Portfolio-Linked Grounded Workbench Items ---
  softwareStartup: {
    id: 'softwareStartup',
    group: 'workbench',
    designator: 'PC-01',
    shortLabel: 'Software Startup',
    hudTag: 'LAPTOP — SOFTWARE STARTUP',
    sectionTitle: 'Software Startup',
    subtitle: 'Full-Stack Engineering & Cloud Tooling',
    coord: 'DESK // FAR-LEFT',
    net: 'DEV_ENV // SHELL',
    accent: '#2D4F63',
    accentText: '#F5F2EB',
  },
  hardwareStartup: {
    id: 'hardwareStartup',
    group: 'workbench',
    designator: 'ARM-4',
    shortLabel: 'Hardware Startup',
    hudTag: 'ROBOTIC ARM — HARDWARE STARTUP',
    sectionTitle: 'Hardware Startup',
    subtitle: '4-DOF Servo Prototype // Applied R&D',
    coord: 'DESK // BACK-RIGHT',
    net: 'ACTUATOR // 6V',
    accent: '#425947',
    accentText: '#F5F2EB',
  },
  writing: {
    id: 'writing',
    group: 'workbench',
    designator: 'BOT-01',
    shortLabel: 'Poetry Bot',
    hudTag: 'DIY BOT — POETRY & STORIES',
    sectionTitle: 'Poetry & Short Stories',
    subtitle: 'Roaming DIY Rover // Literary Notebook',
    coord: 'DESK // PATROL LANE',
    net: 'INK // VERSE',
    accent: '#4F6D4B',
    accentText: '#FBF7F0',
  },
  clubs: {
    id: 'clubs',
    group: 'workbench',
    designator: 'NB-01',
    shortLabel: 'Clubs',
    hudTag: 'NOTEBOOK — CLUBS & CAMPUS',
    sectionTitle: 'Club Activities & Campus Involvement',
    subtitle: 'Spiral Engineering Notebook // Field Log',
    coord: 'DESK // FRONT-LEFT',
    net: 'CAMPUS // COORD',
    accent: '#8B5E34',
    accentText: '#FBF7F0',
  },
  social: {
    id: 'social',
    group: 'workbench',
    designator: 'NOTE-3',
    shortLabel: 'Social Service',
    hudTag: 'STICKY NOTES — SOCIAL SERVICE',
    sectionTitle: 'Social Service & Community Work',
    subtitle: 'Pinned Desk Memos // Outreach & Volunteering',
    coord: 'DESK // FRONT-RIGHT',
    net: 'COMMUNITY // INIT',
    accent: '#5B7048',
    accentText: '#FBF7F0',
  },
  sports: {
    id: 'sports',
    group: 'workbench',
    designator: 'MUG-01',
    shortLabel: 'Sports',
    hudTag: 'COFFEE MUG — SPORTS & FITNESS',
    sectionTitle: 'Sports, Fitness & Beyond Engineering',
    subtitle: 'Stoneware Mug // Off-Bench Balance',
    coord: 'DESK // FRONT-RIGHT',
    net: 'ATHLETICS // HOBBY',
    accent: '#7A2E3A',
    accentText: '#FBF7F0',
  },
  toolkit: {
    id: 'toolkit',
    group: 'workbench',
    designator: 'BOX-12',
    shortLabel: 'Toolkit',
    hudTag: 'ORGANIZER BOX — HARDWARE TOOLKIT',
    sectionTitle: 'Physical Hardware Toolkit & Lab Equipment',
    subtitle: '12-Bay Component Organizer // Bench Inventory',
    coord: 'DESK // MID-RIGHT',
    net: 'LAB // INVENTORY',
    accent: '#3B5263',
    accentText: '#FBF7F0',
  },
};

export const PROFILE_DATA = {
  name: 'Kundan Agarwal',
  headline: 'Electrical & Electronics Engineering Undergraduate',
  institution: 'B.M.S. College of Engineering',
  location: 'Bengaluru, India',
  badge: 'EEE · B.E. // BENGALURU',
  bio: [
    'I am an Electrical and Electronics Engineering undergraduate at B.M.S. College of Engineering in Bengaluru, focused on building practical hardware and power engineering systems from the bench up.',
    'My work bridges physical electronics and analytical modeling—moving comfortably between EV subsystem harnesses, protection relays with current sensing, embedded microcontroller firmware, and power system fault simulation in Python and MATLAB.',
  ],
  focusAreas: [
    {
      label: 'EV & Power Electronics',
      detail: 'Two-wheeler hardware integration, switching stages, and safe low-voltage/traction interfacing.',
    },
    {
      label: 'Protection & Power Systems',
      detail: 'Zoned fault isolation with relays/ICS712 sensors and analytical Z_bus vs. IEC 60909 studies.',
    },
    {
      label: 'Embedded Control & Instrumentation',
      detail: 'STM32/ESP firmware, bench diagnostics, and hardware-in-the-loop bring-up.',
    },
  ],
};

export const PROJECTS_DATA = [
  {
    id: 'ev-subsystem',
    pin: 'PORT_A // P1–P4',
    code: 'PRJ-01',
    title: 'Electric Vehicle Subsystem Prototype',
    category: '2-Wheeler Hardware Build',
    status: 'HARDWARE BUILD',
    summary:
      'Hands-on two-wheeler electric vehicle subsystem prototype covering power distribution, auxiliary load interfacing, protection circuitry, and bench-to-chassis validation.',
    highlights: [
      'Wired and tested subsystem interconnects between battery distribution, controller signal inputs, and auxiliary DC loads on a 2-wheeler EV platform.',
      'Validated harness continuity, switching behavior, and fault-isolation paths at the workbench prior to chassis integration.',
    ],
    stack: ['2-Wheeler EV', 'Power Electronics', 'Wiring Harness', 'Embedded Control', 'Bench Validation'],
    repoUrl: 'https://github.com/agarwalkundan',
  },
  {
    id: 'transmission-protection',
    pin: 'PORT_B // P5–P8',
    code: 'PRJ-02',
    title: 'Multi-Zone Transmission Line Protection',
    category: 'Protection Hardware Demo',
    status: 'DEMO VERIFIED',
    summary:
      'Scaled physical demonstration of multi-zone overcurrent and fault isolation using electromechanical relays and ICS712 current sensors for selective tripping.',
    highlights: [
      'Instrumented segmented transmission line sections with ICS712 Hall-effect current sensors to detect real-time fault current escalation.',
      'Engineered zone-selective coordination logic driving relay stages so downstream faults isolate locally without dropping healthy upstream feeders.',
    ],
    stack: ['Protection Relays', 'ICS712 Sensors', 'Microcontroller', 'Fault Coordination'],
    repoUrl: 'https://github.com/agarwalkundan',
  },
  {
    id: 'nine-bus-fault',
    pin: 'PORT_C // P9–P12',
    code: 'PRJ-03',
    title: '9-Bus Power System Fault Analysis',
    category: 'Power Systems Simulation',
    status: 'VALIDATED',
    summary:
      'Comparative short-circuit and bus impedance study on a standard IEEE 9-bus network benchmarking manual Z_bus matrix calculations against pandapower and IEC 60909.',
    highlights: [
      'Built the full bus impedance matrix (Z_bus) formulation in Python to compute symmetrical and unsymmetrical fault currents and post-fault bus voltages.',
      'Benchmarked analytical Z_bus outputs directly against pandapower short-circuit solvers and IEC 60909 c-factor standards across every bus.',
    ],
    stack: ['Python', 'pandapower', 'Z_bus Matrix', 'IEC 60909', 'Short-Circuit Study'],
    repoUrl: 'https://github.com/agarwalkundan',
  },
];

export const EDUCATION_DATA = {
  degree: 'Bachelor of Engineering (B.E.)',
  major: 'Electrical & Electronics Engineering',
  institution: 'B.M.S. College of Engineering (BMSCE)',
  location: 'Basavanagudi, Bengaluru, Karnataka',
  lcdLine1: 'BMSCE // EEE',
  lcdLine2: 'BENGALURU',
  overview:
    'Rigorous undergraduate curriculum combining foundational electrical machines and power network theory with modern power electronics, feedback control, and scientific computing.',
  coursework: [
    {
      code: 'EEE-PE',
      name: 'Power Electronics',
      focus: 'Controlled rectifiers, DC-DC converters, inverters, gate drive & switching losses.',
    },
    {
      code: 'EEE-PS',
      name: 'Power Systems',
      focus: 'Transmission parameters, load flow, symmetrical components, Z_bus fault analysis & switchgear.',
    },
    {
      code: 'EEE-CS',
      name: 'Control Systems',
      focus: 'Transfer functions, state-space modeling, root locus, Bode stability & PID compensation.',
    },
    {
      code: 'EEE-EM',
      name: 'DC Machines',
      focus: 'Armature reaction, commutation, torque-speed characteristics & motor starter/speed control.',
    },
    {
      code: 'EEE-PY',
      name: 'Python for Engineering',
      focus: 'Numerical matrices, pandapower grid modeling, automated data analysis & instrumentation scripts.',
    },
  ],
};

export const SKILL_CATEGORIES = [
  { id: 'all', label: 'All Skills', potAngle: -0.75, potReading: '10.0', potLabel: 'POS 1 // ALL' },
  { id: 'hardware', label: 'Hardware & Embedded', potAngle: 0.0, potReading: '4.70', potLabel: 'POS 2 // HW & EMBEDDED' },
  { id: 'simulation', label: 'Simulation & Software', potAngle: 0.75, potReading: '22.0', potLabel: 'POS 3 // SIM & SOFTWARE' },
];

export const SKILLS_DATA = [
  {
    categoryId: 'hardware',
    code: 'R1–R2 // HW',
    title: 'Hardware & Embedded Systems',
    description: 'Board-level bring-up, sensing, relay protection, and power switching hardware.',
    items: [
      { name: 'STM32', band: '4.7 kΩ', note: 'Bare-metal / HAL timers, ADC & peripheral bring-up' },
      { name: 'ESP32 / ESP8266', band: '10 kΩ', note: 'Wireless telemetry, serial diagnostics & control nodes' },
      { name: 'Arduino', band: '1.0 kΩ', note: 'Rapid benchtop sensor & actuator prototyping' },
      { name: 'Power Electronics', band: '330 Ω', note: 'Converters, MOSFET/IGBT switching & load interfacing' },
      { name: 'Relays & ICS712 Sensors', band: '2.2 kΩ', note: 'Current sensing, overcurrent trip logic & harnesses' },
      { name: 'Bench Instrumentation', band: '470 Ω', note: 'Multimeter probing, continuity & fault tracing' },
    ],
  },
  {
    categoryId: 'simulation',
    code: 'R3–R4 // SIM',
    title: 'Simulation & Engineering Software',
    description: 'Power network fault modeling, analog circuit transient checks, and Linux workflows.',
    items: [
      { name: 'MATLAB / Simulink', band: '22 kΩ', note: 'Feedback control loops, machines & power system models' },
      { name: 'LTspice', band: '47 kΩ', note: 'Switching transient & analog signal conditioning checks' },
      { name: 'Python & pandapower', band: '100 kΩ', note: 'Z_bus matrix formulation, IEC 60909 & data analysis' },
      { name: 'Linux & Git', band: '1.5 kΩ', note: 'Open-source tooling, shell workflows & repo management' },
    ],
  },
];

export const EXPERIENCE_DATA = [
  {
    id: 'ubucon-2026',
    state: 'ACTIVE // COORD',
    role: 'Student Coordinator',
    organization: 'UbuCon India 2026',
    period: '2026',
    location: 'Bengaluru',
    summary:
      'Coordinating student operations, technical track scheduling, and campus-community outreach for UbuCon India 2026.',
    highlights: [
      'Collaborating with Ubuntu India organizers to manage volunteer teams, speaker logistics, and workshop readiness.',
      'Connecting student developers and hardware tinkerers with open-source engineering sessions.',
    ],
  },
  {
    id: 'college-fest',
    state: 'COORD // EVENTS',
    role: 'College Fest Coordinator',
    organization: 'B.M.S. College of Engineering',
    period: '2024 — 2025',
    location: 'Bengaluru',
    summary:
      'Organized technical and cross-campus festival operations, managing event scheduling, participant onboarding, and on-ground execution.',
    highlights: [
      'Coordinated logistics, technical setup, and multi-team workflows across campus festival events.',
      'Handled real-time troubleshooting and resource allocation under high-footfall event schedules.',
    ],
  },
  {
    id: 'hardware-lead',
    state: 'LEAD // BENCH',
    role: 'Hardware Team Leadership',
    organization: 'EV & Protection Build Teams',
    period: '2024 — Present',
    location: 'Bengaluru',
    summary:
      'Leading peer engineering teams during multi-week subsystem builds and 24–36 hour hardware hackathon sprints.',
    highlights: [
      'Owned wiring harness standards, sensor calibration, and relay protection verification across team sub-assemblies.',
      'Guided team debugging sessions using multimeters, continuity tests, and structured bring-up checklists.',
    ],
  },
];

export const MILESTONES_DATA = [
  {
    id: 'call-auth-hackathon',
    ledColor: '#D98A2B',
    ledName: 'LED1 // AMBER',
    code: 'MS-01',
    title: 'Call-Based Auth & Email Security Prototype',
    kind: 'Hackathon Build',
    summary:
      'Built an out-of-band call-based verification and email security workflow during an engineering hackathon to harden authentication against phishing.',
    details: [
      'Combined real-time call verification triggers with email security checks for multi-factor user confirmation.',
      'Delivered end-to-end working prototype and live demo under strict hackathon sprint deadlines.',
    ],
    tags: ['Hackathon', 'Call Auth', 'Email Security', 'Systems'],
  },
  {
    id: 'semiconductor-curve',
    ledColor: '#4F8F54',
    ledName: 'LED2 // GREEN',
    code: 'MS-02',
    title: 'Semiconductor Characteristics Curve Generator',
    kind: 'Instrumentation Proposal',
    summary:
      'Designed an automated benchtop I–V curve tracer proposal capable of sweeping voltage/current steps to plot live diode, BJT, and MOSFET characteristics.',
    details: [
      'Architected DAC-driven sweep excitation paired with precision shunt current sensing for clean device characterization.',
      'Focused on bridging classroom semiconductor device theory with accessible undergraduate lab instrumentation.',
    ],
    tags: ['Instrumentation', 'DAC Sweep', 'I-V Curves', 'Semiconductors'],
  },
  {
    id: 'parivartan',
    ledColor: '#B33A3A',
    ledName: 'LED3 // RED',
    code: 'MS-03',
    title: "'Parivartan' Mini-Project",
    kind: 'Academic Mini-Project',
    summary:
      'Practical engineering mini-project exploring applied circuit implementation, physical assembly, and structured testing from concept to bench demo.',
    details: [
      'Completed end-to-end component selection, breadboard/perfboard build, and functional verification.',
      'Documented design constraints, operating limits, and iterative hardware refinements.',
    ],
    tags: ['Mini-Project', 'Circuit Build', 'Hardware Testing'],
  },
];

export const CONTACT_DATA = {
  email: 'kundan.agarwal@example.com',
  emailPlaceholderNote: 'Placeholder email — update CONTACT_DATA.email in src/data/portfolioData.js',
  linkedin: 'https://www.linkedin.com/in/kundan-agarwal-outreach/',
  github: 'https://github.com/agarwalkundan',
  resumeUrl: `${import.meta.env?.BASE_URL || '/'}Kundan_Agarwal_Resume.pdf`,
  resumeFileName: 'Kundan_Agarwal_Resume.pdf',
  availability: 'Based in Bengaluru · Open to EEE, Power Systems, EV & Embedded Hardware internships.',
};

// --- 4 New Workbench Portfolio Sections (Editable in portfolioData.js) ---

export const CLUBS_DATA = {
  intro:
    'Hands-on community organizing, technical club workshops, and campus engineering operations alongside my EEE coursework at B.M.S. College of Engineering.',
  entries: [
    {
      id: 'ubucon-coord',
      tag: 'OPEN SOURCE // 2026',
      title: 'UbuCon India 2026 — Student Coordinator',
      org: 'Ubuntu India Community · Bengaluru',
      summary:
        'Serving on the student organizing team for UbuCon India 2026—coordinating speaker schedules, workshop rooms, volunteer desks, and campus outreach.',
      bullets: [
        'Coordinating cross-college student participation, hardware/Linux demos, and volunteer shift handoffs.',
        'Supporting technical session logistics and sponsor/community booth readiness.',
      ],
    },
    {
      id: 'bmsce-clubs',
      tag: 'TECHNICAL CLUBS',
      title: 'IEEE / EEE Technical Club & Hardware Sessions',
      org: 'B.M.S. College of Engineering',
      summary:
        'Active participant and peer mentor in campus electronics and embedded systems sessions, helping juniors transition from breadboards to soldered prototypes.',
      bullets: [
        'Assisted peers with STM32/ESP32 pinouts, multimeter fault debugging, and relay driver schematics.',
        'Co-documented lab event reports, bill-of-materials sheets, and circuit walkthrough notes.',
      ],
    },
    {
      id: 'fest-ops',
      tag: 'FEST COORDINATION',
      title: 'Campus Technical & Cultural Fest Operations',
      org: 'BMSCE Phase Shift / Utsav Coordination',
      summary:
        'Managed event floor logistics, participant check-ins, and equipment staging for multi-team campus competitions and hardware showcases.',
      bullets: [
        'Maintained real-time schedules and backup power/AV setups across concurrent event arenas.',
        'Resolved on-ground technical snags quickly with fellow student coordinators.',
      ],
    },
  ],
};

export const SOCIAL_SERVICE_DATA = {
  intro:
    'Community outreach, STEM workshops, and peer mentoring initiatives alongside undergraduate engineering studies in Bengaluru.',
  initiatives: [
    {
      id: 'stem-outreach',
      color: '#E3C76E',
      label: 'STEM // LITERACY',
      title: 'Campus & Local School STEM Workshops',
      period: '2024 — Present',
      summary:
        'Demonstrating safe low-voltage circuits, solar cells, and basic microcontroller builds to school students to spark hands-on curiosity in electrical engineering.',
      impact: [
        'Guided students through simple LED, switch, and buzzer circuits on solderless breadboards.',
        'Explained everyday electrical safety, energy conservation, and renewable basics.',
      ],
    },
    {
      id: 'community-drives',
      color: '#9DB391',
      label: 'NSS / COMMUNITY',
      title: 'Neighborhood & Campus Volunteering Drives',
      period: '2024 — 2025',
      summary:
        'Participated in student-led collection, awareness, and campus sustainability drives across Bengaluru alongside peer volunteers.',
      impact: [
        'Supported logistics, material sorting, and donor coordination for seasonal community drives.',
        'Helped organize e-waste awareness and responsible disposal reminders for old lab parts.',
      ],
    },
    {
      id: 'peer-mentoring',
      color: '#D4846A',
      label: 'PEER SUPPORT',
      title: 'First-Year Lab Orientation & Study Circles',
      period: '2025 — Present',
      summary:
        'Helping incoming undergraduate batches navigate basic electrical lab instruments, Python setup, and Linux CLI tooling.',
      impact: [
        'Shared open study notes on circuit analysis, DC machines, and LTspice simulation basics.',
        'Hosted informal pre-lab troubleshooting check-ins before practical exams.',
      ],
    },
  ],
};

export const SPORTS_DATA = {
  intro:
    'Staying sharp off the soldering bench—balancing engineering sprints with court sports, campus fitness routines, and outdoor endurance.',
  activities: [
    {
      id: 'badminton-tt',
      badge: 'RACKET SPORTS',
      title: 'Badminton & Table Tennis',
      summary:
        'Regular evening doubles and singles sessions on campus courts—fast footwork, reflexes, and friendly inter-department matches.',
      tags: ['Singles & Doubles', 'Campus Courts', 'Agility'],
    },
    {
      id: 'cricket-football',
      badge: 'TEAM PLAY',
      title: 'Weekend Cricket & 5-a-Side Football',
      summary:
        'Pickup matches with hostel and college friends around Bengaluru, building teamwork and unwinding after lab submissions.',
      tags: ['Team Strategy', 'Weekend Turf', 'Endurance'],
    },
    {
      id: 'fitness-hobbies',
      badge: 'FITNESS & BEYOND',
      title: 'Morning Running, Cycling & Tinkering',
      summary:
        'Consistent bodyweight strength work, morning runs around Basavanagudi parks, and taking apart old electronics to salvage motors and heatsinks.',
      tags: ['Running', 'Strength Training', 'Hardware Teardowns'],
    },
  ],
};

export const TOOLKIT_DATA = {
  intro:
    'Physical microcontrollers, sensing modules, test instruments, and bench tools stocked inside the hardware organizer box and floating across the zero-G lab.',
  categories: [
    {
      id: 'mcus',
      bay: 'BAY 01–03',
      title: 'Microcontrollers & Dev Boards',
      items: [
        { name: 'STM32F4 / BluePill (STM32F103)', spec: 'ARM Cortex-M · SWD Debug' },
        { name: 'ESP32-WROOM & ESP8266 NodeMCU', spec: 'Wi-Fi / BLE · UART Telemetry' },
        { name: 'Arduino Uno / Nano', spec: 'ATmega328P · 5V Bench Prototyping' },
      ],
    },
    {
      id: 'sensing-power',
      bay: 'BAY 04–07',
      title: 'Sensors, Relays & Passives',
      items: [
        { name: 'ICS712 / ACS712 Current Sensors', spec: 'Hall-Effect · Fault Current Capture' },
        { name: '5V / 12V SPDT Electromechanical Relays', spec: 'Opto-Isolated Trip Stages' },
        { name: 'E24 Ceramic Resistors & Electrolytics', spec: '100Ω–1MΩ · 100µF–1000µF' },
        { name: '555 Timers, 16x2 LCD & Rotary Pots', spec: 'Analog Timing & UI Diagnostics' },
      ],
    },
    {
      id: 'instruments',
      bay: 'BAY 08–12',
      title: 'Benchtop Instruments & Hand Tools',
      items: [
        { name: 'Digital Storage Oscilloscope & Bench PSU', spec: 'Dual-Channel Waveform & 0–12V Rail' },
        { name: 'Auto-Ranging Digital Multimeter', spec: 'DC V · Ω · Capacitance · Continuity' },
        { name: 'Temperature-Controlled Soldering Iron', spec: '60/40 Rosin Solder & Brass Wool' },
        { name: 'Vernier Caliper & Wire Strippers', spec: 'Enclosure Fit & EV Harness Prep' },
      ],
    },
  ],
};

// --- Literary Corner: Poetry & Short Stories (Editable placeholders in portfolioData.js) ---
export const WRITING_DATA = {
  intro:
    'A quiet corner away from datasheets and bus matrices—poems and short fiction written between late-night lab runs in Bengaluru.',
  poems: [
    {
      id: 'poem-1',
      title: 'Copper Traces in the Rain',
      date: 'PLACEHOLDER · 2026',
      tag: 'FREE VERSE',
      stanzas: [
        'Between the hum of transformers at dusk,\nand monsoon puddles holding streetlamp amber,\nwe trace paths across green fiberglass\nas if every circuit were a small promise kept.',
        'Nine volts of quiet certainty,\na tin fillet cooling in a steady breath—\neven in zero gravity, some lines remember\nwhich way home currents flow.',
      ],
    },
    {
      id: 'poem-2',
      title: 'Notes from a Midnight Bench',
      date: 'PLACEHOLDER · 2025',
      tag: 'SHORT POEM',
      stanzas: [
        'Two ultrasonic eyes blink amber in the dark,\nmeasuring the silence between resistor bands.\nReplace this stanza in portfolioData.js\nwith your own lines whenever inspiration lands.',
      ],
    },
  ],
  shortStories: [
    {
      id: 'story-1',
      title: 'The Last Relay on Bus Nine',
      date: 'PLACEHOLDER · SHORT FICTION',
      readTime: '3 MIN READ',
      excerpt: 'A short story placeholder about midnight diagnostics and quiet camaraderie in the lab.',
      paragraphs: [
        'The oscilloscope trace held steady as a heartbeat while rain tapped along the corrugated awning outside Basavanagudi. Somewhere between the second cup of filter coffee and the fourth continuity check, the stubborn relay finally clicked cleanly into place.',
        'Replace this narrative in WRITING_DATA.shortStories inside src/data/portfolioData.js with your own short stories, essays, or flash fiction.',
      ],
    },
    {
      id: 'story-2',
      title: 'Paper Boats & Tin Solder',
      date: 'PLACEHOLDER · FLASH FICTION',
      readTime: '2 MIN READ',
      excerpt: 'A brief vignette placeholder capturing campus evenings and small homemade machines.',
      paragraphs: [
        'On the top shelf of the workshop sat an olive-green robot stitched together from spare standoffs, copper wire, and an amber OLED screen that only ever blinked when someone paused to listen.',
        'Add your real story text here in src/data/portfolioData.js whenever you are ready.',
      ],
    },
  ],
};

// --- Startup Ventures (Editable placeholders in portfolioData.js) ---
export const SOFTWARE_STARTUP_DATA = {
  badge: 'SOFTWARE VENTURE // PLACEHOLDER',
  name: 'Startup Core — Software & Automation Initiative',
  role: 'Co-Founder & Systems Engineer',
  mission:
    'Building pragmatic software tools, developer automation scripts, and lightweight web/cloud infrastructure for engineering workflows.',
  overview:
    'Early-stage software venture combining clean backend APIs, cross-platform CLI/PowerShell automation, and real-time telemetry dashboards. Replace this placeholder copy inside SOFTWARE_STARTUP_DATA in src/data/portfolioData.js with your live product story.',
  highlights: [
    'Architected Linux + Windows automation pipelines (`deploy.ps1`, Node/Python microservices) for rapid deployment and health checks.',
    'Designed developer-facing APIs and monitoring panels bridging local hardware streams with cloud storage.',
  ],
  stack: ['React', 'Node.js', 'Python', 'Linux / Shell', 'PowerShell', 'REST APIs'],
  links: [
    { label: 'GitHub Organization / Repo', url: 'https://github.com/agarwalkundan' },
    { label: 'LinkedIn Updates', url: 'https://www.linkedin.com/in/kundan-agarwal-outreach/' },
  ],
};

export const HARDWARE_STARTUP_DATA = {
  badge: 'HARDWARE R&D // PLACEHOLDER',
  name: 'Applied Robotics & EV Hardware Venture',
  role: 'Hardware & Embedded Systems Lead',
  mission:
    'Prototyping modular electromechanical actuators, EV power-train subsystems, and field-serviceable embedded hardware from bench concept to physical rig.',
  overview:
    'Hardware R&D venture focused on servo-actuated robotics, two-wheeler EV subsystem harnesses, and rugged sensing modules. Update HARDWARE_STARTUP_DATA in src/data/portfolioData.js with your venture name, milestones, and hardware specs.',
  prototypes: [
    {
      code: 'PROTO-01',
      title: '4-DOF Benchtop Servo Manipulator',
      detail: 'Articulated shoulder/elbow/wrist linkage with parallel 2-finger gripper and PWM servo control loop.',
    },
    {
      code: 'PROTO-02',
      title: '2-Wheeler EV Subsystem & Protection Stage',
      detail: 'Bench-validated power distribution harness, relay trip logic, and ICS712 current feedback.',
    },
  ],
  stack: ['STM32', 'PWM Servos', 'Power Electronics', 'EV Harnesses', 'CAD / Prototyping'],
  links: [
    { label: 'Hardware Repos', url: 'https://github.com/agarwalkundan' },
  ],
};

// Clean semantic aliases for easy customization in portfolioData.js
export const softwareStartup = SOFTWARE_STARTUP_DATA;
export const hardwareStartup = HARDWARE_STARTUP_DATA;
export const writing = WRITING_DATA;
export const clubs = CLUBS_DATA;
export const socialService = SOCIAL_SERVICE_DATA;
export const sports = SPORTS_DATA;

// Lab Gear Interactive Modes Metadata
export const OSCILLOSCOPE_MODES = [
  { id: 'sine', label: 'SINE WAVE', freq: '1.00 kHz', vpp: '3.30 Vpp', sub: 'CH1 // AC COUPLED' },
  { id: 'square', label: 'SQUARE WAVE', freq: '2.50 kHz', vpp: '5.00 Vpp', sub: 'CH1 // TTL CLOCK' },
  { id: 'pwm', label: 'PWM SIGNAL', freq: '10.0 kHz', vpp: '35% DUTY', sub: 'CH1 // GATE DRIVE' },
  { id: 'triangle', label: 'TRIANGLE', freq: '500 Hz', vpp: '4.00 Vpp', sub: 'CH1 // RAMP SWEEP' },
];

export const PSU_VOLTAGES = [
  { volts: 3.3, label: '3.30', amps: '0.42', pulseSpeed: 0.48, pulseIntensity: 0.85, status: '3.3V LOGIC' },
  { volts: 5.0, label: '5.00', amps: '0.68', pulseSpeed: 0.72, pulseIntensity: 1.05, status: '5.0V RAIL' },
  { volts: 12.0, label: '12.0', amps: '1.15', pulseSpeed: 1.15, pulseIntensity: 1.4, status: '12V MOTOR' },
];

export const DMM_MODES = [
  { id: 'V_DC', label: 'DC V', dialAngle: -0.65, defaultVal: '9.02', defaultUnit: 'V', sub: 'MANUAL // DC VOLTS' },
  { id: 'OHM', label: 'Ω', dialAngle: 0.35, defaultVal: '10.0', defaultUnit: 'kΩ', sub: 'MANUAL // RESISTANCE' },
  { id: 'CAP', label: 'µF', dialAngle: 1.15, defaultVal: '470', defaultUnit: 'µF', sub: 'MANUAL // CAPACITANCE' },
  { id: 'CONT', label: 'CONT', dialAngle: 1.75, defaultVal: '0.02', defaultUnit: 'Ω', sub: 'BEEP ♪ // CONTINUITY' },
];
