export type VisualKind = 'ats' | 'learn' | 'civic' | 'play' | 'crowd';
export type ProjectCategory = 'ALL' | 'WEB' | 'MOBILE' | 'CIVIC';
export type ProjectTone = 'lime' | 'violet' | 'orange' | 'cyan' | 'amber';

export interface ProjectItem {
  id: string;
  n: string;
  name: string;
  codename: string;
  type: string;
  category: Exclude<ProjectCategory, 'ALL'>;
  status: string;
  desc: string;
  highlights: string[];
  stack: string[];
  impact: string;
  role: string;
  tone: ProjectTone;
  visual: VisualKind;
  shortLabel: string;
  url: string;
  cta: string;
  externalNote?: string;
}

export const projects: ProjectItem[] = [
  {
    id: 'skillstream',
    n: '01',
    name: 'SKILLSTREAM AI',
    codename: 'OP // TALENT-ENGINE',
    type: 'AI RECRUITMENT PLATFORM · SaaS',
    category: 'WEB',
    status: 'LIVE PROD',
    desc: 'A multi-role AI recruitment ecosystem uniting candidates, employers and vendors inside structured hiring workflows — covering job discovery, screening, assessments and pipeline tracking.',
    highlights: [
      '44+ responsive frontend screens across Candidate, Employer & Vendor roles',
      'Modular reusable React component architecture & API-connected dashboards',
      'Unified workflows for hiring stages, profiles and assessment readiness',
    ],
    stack: ['React.js', 'JavaScript', 'Vite', 'Tailwind CSS', 'REST APIs'],
    impact: '~44 frontend screens engineered across 3 core user modules.',
    role: 'Frontend architecture · reusable UI systems · responsive layouts · API integration',
    tone: 'lime',
    visual: 'ats',
    shortLabel: 'skillstreamjobs.us',
    url: 'https://skillstreamjobs.us/',
    cta: 'LAUNCH SKILLSTREAM',
  },
  {
    id: 'gradeup',
    n: '02',
    name: 'GRADEUP AI',
    codename: 'OP // LEARN-CORE',
    type: 'AI LEARNING & ASSESSMENT',
    category: 'WEB',
    status: 'LIVE APP',
    desc: 'An AI-enabled education and assessment platform engineered around interactive learning journeys, skill progression tracking and streamlined evaluation experiences.',
    highlights: [
      'Interactive learning & assessment flows built for clarity and speed',
      'Responsive UI states connected directly to backend REST services',
      'End-to-end manual UI validation across desktop and mobile viewports',
    ],
    stack: ['React.js', 'JavaScript', 'REST APIs', 'Responsive UI'],
    impact: 'Delivered core frontend learning journeys and assessment interfaces.',
    role: 'Frontend engineering · UI implementation · API integration · manual QA',
    tone: 'violet',
    visual: 'learn',
    shortLabel: 'gradeup · amplifyapp.com',
    url: 'https://main.dr2vb0qdtnljh.amplifyapp.com/',
    cta: 'OPEN GRADEUP AI',
  },
  {
    id: 'people-connect',
    n: '03',
    name: 'PEOPLE CONNECT',
    codename: 'OP // CIVIC-LINK',
    type: 'CIVIC TECHNOLOGY · WEB & MOBILE APP',
    category: 'CIVIC',
    status: 'WEB & MOBILE',
    desc: 'An independent civic-tech platform spanning both a website and mobile app, empowering citizens to report local public issues with descriptions and photo evidence for faster routing and resolution by administration.',
    highlights: [
      'Full-stack ownership across website, mobile app & backend deployment',
      'Photo-backed civic issue reporting, tracking & structured routing flows',
      'Web and mobile experiences paired with custom Node/Express & MongoDB APIs',
    ],
    stack: ['React.js', 'React Native', 'Expo', 'Node.js', 'Express.js', 'MongoDB'],
    impact: 'Independently delivered web & mobile apps, backend APIs, database & QA.',
    role: 'End-to-end product ownership · web & mobile UI · REST APIs · database & testing',
    tone: 'orange',
    visual: 'civic',
    shortLabel: 'political-mob.vercel.app',
    url: 'https://political-mob.vercel.app/',
    cta: 'VISIT WEBSITE',
    externalNote: 'Link opens the web version · Companion mobile app also built',
  },
  {
    id: 'dramaplex',
    n: '04',
    name: 'DRAMAPLEX',
    codename: 'OP // STREAM-PULSE',
    type: 'MOBILE APPLICATION · PUBLISHED',
    category: 'MOBILE',
    status: 'PLAY STORE',
    desc: 'A mobile-first vertical streaming application crafted for binge-worthy short-form episodic dramas — featuring rapid episode navigation, responsive player UI and polished viewing flows.',
    highlights: [
      'Published on the Google Play Store for mobile drama audiences',
      'Vertical short-form viewing experience with reusable component library',
      'API-driven episode catalog integration & multi-device UI validation',
    ],
    stack: ['React Native', 'JavaScript', 'REST APIs', 'Mobile UI'],
    impact: 'Live mobile release published on Google Play Store.',
    role: 'Mobile UI development · reusable components · API integration · validation',
    tone: 'cyan',
    visual: 'play',
    shortLabel: 'play.google.com · dramaplex',
    url: 'https://play.google.com/store/search?q=DramaPlex&c=apps',
    cta: 'VIEW ON PLAY STORE',
  },
  {
    id: 'crowd-management',
    n: '05',
    name: 'CROWD MANAGEMENT SYSTEM',
    codename: 'OP // SENTINEL-GRID',
    type: 'MONITORING & OPERATIONS · WEB PLATFORM',
    category: 'CIVIC',
    status: 'LIVE DEMO',
    desc: 'A crowd monitoring and operational management web application designed to help organizers and safety teams track zone activity, manage venue flow, coordinate responses and maintain safer public gatherings.',
    highlights: [
      'Operations-focused dashboard for monitoring crowd flow & zone readiness',
      'Structured safety workflows designed for clarity during high-density events',
      'Cloud-deployed responsive interface accessible across command & mobile screens',
    ],
    stack: ['Web Frontend', 'Responsive UI', 'REST APIs', 'Cloud Deploy'],
    impact: 'Live cloud deployment supporting real-world event & crowd safety workflows.',
    role: 'Interface engineering · operational UX · responsive web delivery · testing',
    tone: 'amber',
    visual: 'crowd',
    shortLabel: 'crowd-management-system.onrender.com',
    url: 'https://crowd-management-system-jwwk.onrender.com',
    cta: 'LAUNCH CROWD SYSTEM',
    externalNote: 'Hosted on Render (first load may take ~30s to wake)',
  },
];

export const skills = [
  {
    code: '01',
    title: 'FRONTEND ENGINE',
    level: 94,
    items: [
      'React.js',
      'JavaScript ES6+',
      'React Native',
      'HTML5',
      'CSS3',
      'Tailwind CSS',
      'Styled Components',
      'Vite',
      'React Router',
      'Context API',
      'Responsive UI',
      'Reusable Components',
    ],
  },
  {
    code: '02',
    title: 'MOBILE & PRODUCT',
    level: 88,
    items: [
      'Expo',
      'EAS Build',
      'Mobile UI',
      'Application Workflows',
      'Cross-platform UI',
      'Product Feature Delivery',
    ],
  },
  {
    code: '03',
    title: 'API & BACKEND',
    level: 80,
    items: [
      'REST API Integration',
      'Node.js',
      'Express.js',
      'MongoDB',
      'Frontend–Backend Integration',
      'Data Handling',
    ],
  },
  {
    code: '04',
    title: 'QUALITY & QA',
    level: 90,
    items: [
      'Manual Testing',
      'Functional Testing',
      'UI Testing',
      'Integration Testing',
      'Regression Testing',
      'Test Scenarios',
      'Bug Reporting',
      'Retesting',
    ],
  },
  {
    code: '05',
    title: 'DESIGN & MOTION',
    level: 86,
    items: [
      'UI Implementation',
      'Figma Handoff',
      'Scroll Animations',
      'Visual Consistency',
      'Design Thinking',
      'Accessibility Basics',
    ],
  },
  {
    code: '06',
    title: 'LEADERSHIP & OPS',
    level: 85,
    items: [
      'Requirement Analysis',
      'Team Coordination',
      'Communication',
      'Customer Interaction',
      'Business Development',
      'Marketing & Sales Exposure',
      'Documentation',
      'Problem Solving',
    ],
  },
];

export const processSteps = [
  ['01', 'DISCOVER', 'Decode the problem space, user behavior and mission requirements.'],
  ['02', 'ARCHITECT', 'Break big ideas into sharp, modular screens, flows and API contracts.'],
  ['03', 'VISUALIZE', 'Craft bold interface systems, motion rhythms and responsive breakpoints.'],
  ['04', 'ENGINEER', 'Ship clean, reusable React & React Native code tuned for performance.'],
  ['05', 'STRESS-TEST', 'Validate edge cases, hunt UI defects and tighten every interaction.'],
  ['06', 'DEPLOY', 'Integrate, document and launch production-ready digital experiences.'],
] as const;

export interface SocialLink {
  id: 'linkedin' | 'github' | 'instagram' | 'email';
  label: string;
  handle: string;
  url: string;
  action: string;
  external: boolean;
}

export const socials: SocialLink[] = [
  {
    id: 'linkedin',
    label: 'LINKEDIN',
    handle: 'in/ajeeth-r-790886176',
    url: 'https://www.linkedin.com/in/ajeeth-r-790886176',
    action: 'VIEW PROFILE',
    external: true,
  },
  {
    id: 'github',
    label: 'GITHUB',
    handle: '@Ajeeth050699',
    url: 'https://github.com/Ajeeth050699',
    action: 'EXPLORE REPOS',
    external: true,
  },
  {
    id: 'instagram',
    label: 'INSTAGRAM',
    handle: '@ajeeth_reigns',
    url: 'https://www.instagram.com/ajeeth_reigns/',
    action: 'FOLLOW FEED',
    external: true,
  },
  {
    id: 'email',
    label: 'EMAIL',
    handle: 'ajuukuty@gmail.com',
    url: 'mailto:ajuukuty@gmail.com',
    action: 'SEND MAIL',
    external: false,
  },
];

export const journey = [
  {
    date: '2024 — PRESENT',
    company: 'Prowess Publishing and Software Solutions Private Limited',
    role: 'Frontend Developer',
    desc: 'Frontend application development, React component architecture, REST API integration, responsive interfaces, SaaS dashboards, UI implementation and manual testing.',
    tag: 'ACTIVE',
  },
  {
    date: '2023',
    company: 'Tardiverse',
    role: 'Frontend Developer',
    desc: 'Built interactive React interfaces, reusable components, responsive layouts and API-connected application features; supported debugging and UI validation.',
    tag: 'SHIPPED',
  },
  {
    date: '2022',
    company: 'XBI4',
    role: 'Associate Developer',
    desc: 'Supported web application development, frontend implementation, API integration, issue resolution and functional validation.',
    tag: 'CORE',
  },
  {
    date: '2021',
    company: 'Exide Industries Limited',
    role: 'Graduate Apprentice Trainee',
    desc: 'Supported operational and technical activities, process coordination, reporting and documentation in an industrial environment.',
    tag: 'OPS',
  },
  {
    date: '2020',
    company: 'Krishna Yamaha Motors',
    role: 'Team Leader',
    desc: 'Coordinated showroom sales and service activities, supported customer relationships, team coordination, follow-ups and daily operational targets.',
    tag: 'LEAD',
  },
];
