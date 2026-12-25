/**
 * Centralized Feature & Route Registry for CareerPilot Guide.
 * Every route here corresponds strictly to a real route in src/App.jsx.
 * Used as the single source of truth for deterministic navigation,
 * page-aware suggestions, auth checks, and guided tour targets.
 */

export const GUIDE_FEATURES = [
  {
    id: 'home',
    name: 'Home',
    route: '/',
    requiresAuth: false,
    category: 'discovery',
    description: 'Overview of CareerPilot AI, how scoring works, core capabilities, streams, and FAQ.',
    keywords: ['home', 'overview', 'landing', 'start', 'main page', 'about', 'what is careerpilot'],
    related: ['assessment', 'explore', 'demo'],
    tourTarget: '[data-tour="hero-intro"]',
  },
  {
    id: 'assessment',
    name: 'Start Free Assessment',
    route: '/assessment',
    requiresAuth: true,
    category: 'core',
    description: '8-step guided intake covering your stream, marks, subjects, interests, budget, location, and goals. Saves a report in your adult (18+) account.',
    keywords: ['assessment', 'quiz', 'test', 'start assessment', 'evaluate', '8-step', 'intake', 'generate report', 'personalized'],
    related: ['explore', 'dashboard', 'auth'],
    tourTarget: '[data-tour="start-assessment"]',
  },
  {
    id: 'assessment_pcm',
    name: 'PCM Careers Assessment',
    route: '/assessment?stream=pcm',
    requiresAuth: true,
    category: 'streams',
    description: 'Preselects PCM (Physics, Chemistry, Maths) for engineering, computing, data analytics, electronics, and architecture.',
    keywords: ['pcm', 'computer science', 'software', 'coding', 'programming', 'engineering', 'btech', 'electronics', 'data', 'architecture', 'maths', 'physics'],
    related: ['explore', 'streams_section'],
    tourTarget: '[data-tour="stream-explorer"]',
  },
  {
    id: 'assessment_pcb',
    name: 'PCB Careers Assessment',
    route: '/assessment?stream=pcb',
    requiresAuth: true,
    category: 'streams',
    description: 'Preselects PCB (Physics, Chemistry, Biology) for medicine, nursing, pharmacy, genetics, physiotherapy, and ecology.',
    keywords: ['pcb', 'biology', 'medicine', 'doctor', 'mbbs', 'neet', 'nursing', 'pharmacy', 'genetics', 'biotech', 'healthcare', 'medical'],
    related: ['explore', 'streams_section'],
    tourTarget: '[data-tour="stream-explorer"]',
  },
  {
    id: 'assessment_commerce',
    name: 'Commerce Careers Assessment',
    route: '/assessment?stream=commerce',
    requiresAuth: true,
    category: 'streams',
    description: 'Preselects Commerce for accounting, auditing, financial analysis, economics, entrepreneurship, and logistics.',
    keywords: ['commerce', 'finance', 'accounting', 'ca', 'chartered accountant', 'economics', 'bba', 'bcom', 'business', 'startup', 'logistics'],
    related: ['explore', 'streams_section'],
    tourTarget: '[data-tour="stream-explorer"]',
  },
  {
    id: 'assessment_arts',
    name: 'Arts & Law Assessment',
    route: '/assessment?stream=arts',
    requiresAuth: true,
    category: 'streams',
    description: 'Preselects Arts & Humanities for law, interaction design, psychology, journalism, publishing, and public policy.',
    keywords: ['arts', 'humanities', 'law', 'lawyer', 'clat', 'design', 'ui', 'ux', 'psychology', 'journalism', 'policy', 'upsc', 'animation', 'literature'],
    related: ['explore', 'streams_section'],
    tourTarget: '[data-tour="stream-explorer"]',
  },
  {
    id: 'explore',
    name: 'Explore Privately',
    route: '/explore',
    requiresAuth: false,
    category: 'core',
    description: 'No account needed. Load the 27-direction catalogue, test preference scoring locally, and calculate annual costs privately on your device.',
    keywords: ['explore', 'private', 'no account', 'under 18', 'offline', 'catalogue', 'cost calculator', 'budget', 'fees', 'tuition', 'compare costs'],
    related: ['demo', 'assessment'],
    tourTarget: '[data-tour="explore-careers"]',
  },
  {
    id: 'demo',
    name: 'Sample Report',
    route: '/demo',
    requiresAuth: false,
    category: 'discovery',
    description: 'Inspect a fictional student report to see how preference matches, explanations, weekly activities, and official sources look.',
    keywords: ['sample', 'demo', 'example', 'example report', 'preview', 'what does a report look like'],
    related: ['explore', 'assessment'],
    tourTarget: null,
  },
  {
    id: 'dashboard',
    name: 'Student Dashboard',
    route: '/dashboard',
    requiresAuth: true,
    category: 'account',
    description: 'Access your saved career reports, reference exam portals, scholarship resources, and stream overview.',
    keywords: ['dashboard', 'saved reports', 'previous results', 'my reports', 'history', 'exams', 'scholarships', 'nsp'],
    related: ['assessment', 'notifications', 'settings'],
    tourTarget: null,
  },
  {
    id: 'notifications',
    name: 'Notifications',
    route: '/notifications',
    requiresAuth: true,
    category: 'account',
    description: 'View report notifications and optional reference links for exams and scholarships based on your settings.',
    keywords: ['notifications', 'alerts', 'updates', 'deadlines', 'notices', 'inbox'],
    related: ['dashboard', 'settings'],
    tourTarget: null,
  },
  {
    id: 'settings',
    name: 'Profile & Settings',
    route: '/settings',
    requiresAuth: true,
    category: 'account',
    description: 'Update your academic profile, manage notification toggles, export a JSON copy of your data, change password, or delete your account.',
    keywords: ['profile', 'settings', 'account', 'export', 'json', 'download data', 'password', 'change password', 'delete account', 'academic profile'],
    related: ['dashboard', 'privacy'],
    tourTarget: null,
  },
  {
    id: 'auth',
    name: 'Sign In / Register',
    route: '/auth',
    requiresAuth: false,
    category: 'account',
    description: 'Save reports with an adult account or a verified guardian invitation. Private exploration needs no account.',
    keywords: ['sign in', 'login', 'log in', 'register', 'sign up', 'create account', 'account'],
    related: ['explore', 'reset_password'],
    tourTarget: null,
  },
  {
    id: 'reset_password',
    name: 'Password Recovery',
    route: '/reset-password',
    requiresAuth: false,
    category: 'account',
    description: 'Request a password reset link if email delivery is configured.',
    keywords: ['forgot password', 'reset password', 'password recovery', 'locked out'],
    related: ['auth'],
    tourTarget: null,
  },
  {
    id: 'support',
    name: 'Support Center',
    route: '/support',
    requiresAuth: false,
    category: 'help',
    description: 'Documentation covering scoring rules, official admissions verification, and printing/saving reports.',
    keywords: ['support', 'help', 'documentation', 'guide', 'print', 'pdf', 'cutoffs', 'eligibility'],
    related: ['contact', 'privacy'],
    tourTarget: null,
  },
  {
    id: 'contact',
    name: 'Contact',
    route: '/contact',
    requiresAuth: false,
    category: 'help',
    description: 'Prepare a question draft to copy locally (direct messaging is currently unavailable).',
    keywords: ['contact', 'message', 'email', 'reach out', 'secretariat'],
    related: ['support'],
    tourTarget: null,
  },
  {
    id: 'privacy',
    name: 'Privacy Policy',
    route: '/privacy',
    requiresAuth: false,
    category: 'legal',
    description: 'Details on account storage, report retention (up to 50), JSON export, and deletion controls.',
    keywords: ['privacy', 'data', 'storage', 'sqlite', 'security', 'gdpr', 'retention'],
    related: ['terms', 'cookies'],
    tourTarget: null,
  },
  {
    id: 'terms',
    name: 'Terms & Conditions',
    route: '/terms',
    requiresAuth: false,
    category: 'legal',
    description: 'Usage terms, free educational access notice, and advisory disclaimers.',
    keywords: ['terms', 'conditions', 'legal', 'disclaimer', 'rules'],
    related: ['privacy', 'cookies'],
    tourTarget: null,
  },
  {
    id: 'cookies',
    name: 'Cookie Preferences',
    route: '/cookies',
    requiresAuth: false,
    category: 'legal',
    description: 'Manage browser storage preferences for essential and optional categories.',
    keywords: ['cookie', 'cookies', 'local storage', 'consent', 'preferences'],
    related: ['privacy'],
    tourTarget: null,
  },
  {
    id: 'maintenance',
    name: 'Service Status',
    route: '/maintenance',
    requiresAuth: false,
    category: 'help',
    description: 'Check live server connectivity before starting or saving an assessment.',
    keywords: ['status', 'server', 'down', 'offline', 'unavailable', 'maintenance', 'error', 'connection'],
    related: ['explore', 'support'],
    tourTarget: null,
  },
  {
    id: 'streams_section',
    name: 'Academic Stream Explorer',
    route: '/#streams',
    requiresAuth: false,
    category: 'discovery',
    description: 'Compare PCM, PCB, Commerce, and Arts & Law directly on the landing page.',
    keywords: ['streams', 'stream explorer', 'available streams'],
    related: ['assessment_pcm', 'assessment_pcb', 'assessment_commerce', 'assessment_arts'],
    tourTarget: '[data-tour="stream-explorer"]',
  },
];

export const APPROVED_ROUTE_SET = new Set(GUIDE_FEATURES.map((f) => f.route));

export function isApprovedRoute(route) {
  if (typeof route !== 'string') return false;
  if (APPROVED_ROUTE_SET.has(route)) return true;
  return /^\/report\/[A-Za-z0-9_-]+$/.test(route);
}

export function getFeatureById(id) {
  return GUIDE_FEATURES.find((f) => f.id === id) || null;
}

export function searchFeatures(query) {
  const q = String(query || '').toLowerCase().trim();
  if (!q) return [];
  return GUIDE_FEATURES.map((feature) => {
    let score = 0;
    if (feature.name.toLowerCase().includes(q)) score += 6;
    if (feature.description.toLowerCase().includes(q)) score += 2;
    for (const kw of feature.keywords) {
      if (q.includes(kw) || kw.includes(q)) score += 3;
    }
    return { feature, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.feature);
}

export const TOUR_STEPS = [
  {
    id: 'welcome',
    route: '/',
    target: '[data-tour="hero-intro"]',
    title: 'Welcome to CareerPilot AI',
    description:
      'CareerPilot helps Class 12 students compare 27 career directions using transparent scoring, reviewed public references, and separate cost checks.',
  },
  {
    id: 'start-assessment',
    route: '/',
    target: '[data-tour="start-assessment"]',
    title: 'Start a Personalized Assessment',
    description:
      'The 8-step assessment captures your stream, subjects, interests, goals, and budget notes to save a report in your adult (18+) account.',
  },
  {
    id: 'explore-careers',
    route: '/',
    target: '[data-tour="explore-careers"]',
    title: 'Explore Privately (No Account)',
    description:
      'Under 18 or prefer not to register? Open Explore Privately to test preference scoring and calculate annual costs directly in your browser.',
  },
  {
    id: 'capabilities',
    route: '/',
    target: '[data-tour="capabilities"]',
    title: 'Chapter 02 — Career Intelligence',
    description:
      'Switch between Assessment, Career Matches, Reasoning, and Education Costs to see how every recommendation traces back to your answers.',
  },
  {
    id: 'how-it-works',
    route: '/',
    target: '[data-tour="how-it-works"]',
    title: 'Chapter 03 — Four-Panel Process',
    description:
      'Follow the 4-panel sequence: Assess, Discover, Understand, and Plan your next realistic step.',
  },
  {
    id: 'streams',
    route: '/',
    target: '[data-tour="stream-explorer"]',
    title: 'Chapter 04 — Choose Your Path',
    description:
      'Pick PCM, PCB, Commerce, or Arts & Law to jump straight into an assessment with that stream preselected.',
  },
];

/**
 * Page-aware greeting & starter questions adapted strictly to the active route.
 */
export function getPageContext(pathname, isAuthenticated) {
  if (pathname.startsWith('/report/')) {
    return {
      pageName: 'Report',
      greeting:
        'You are viewing a saved report. Ask why a field matched, compare options, or calculate annual costs below.',
      starters: [
        'How are scores calculated?',
        'Where can I compare education costs?',
        'How do I print this report?',
        'Show me around the website',
      ],
    };
  }
  if (pathname === '/assessment') {
    return {
      pageName: 'Assessment',
      greeting:
        'Need help with the assessment? I can explain each step and how answers affect scoring — without answering personal questions for you.',
      starters: [
        'How are recommendations generated?',
        'Do marks lower my match score?',
        'Can I explore without an account?',
        'Where should I start?',
      ],
    };
  }
  if (pathname === '/explore') {
    return {
      pageName: 'Private Explorer',
      greeting:
        'Your selections and cost calculations stay on this page. Clear your answers before sharing this device.',
      starters: [
        'How are recommendations generated?',
        'How does the cost calculator work?',
        'What are the available streams?',
        'How do I save a report?',
      ],
    };
  }
  if (pathname === '/dashboard') {
    return {
      pageName: 'Dashboard',
      greeting:
        'Find your saved reports, reference exam portals, scholarships, and stream overview from here.',
      starters: [
        'How can I access my previous results?',
        'Start a new assessment',
        'Where are privacy & export settings?',
        'Show me around the website',
      ],
    };
  }
  if (pathname === '/auth' || pathname === '/login' || pathname === '/signup') {
    return {
      pageName: 'Sign In',
      greeting:
        'Saved accounts require declaring you are 18+. Never share your password in this chat. Prefer no account? Explore privately instead.',
      starters: [
        'Can I explore without an account?',
        'I forgot my password',
        'What data does an account store?',
        'What is CareerPilot?',
      ],
    };
  }
  if (pathname === '/profile' || pathname === '/settings') {
    return {
      pageName: 'Profile & Settings',
      greeting:
        'Update your academic profile, notification choices, export a JSON copy, or manage account security here.',
      starters: [
        'How do I download my data?',
        'How do I change my password?',
        'How do I delete my account?',
        'Go to dashboard',
      ],
    };
  }
  if (pathname === '/offline' || pathname === '/maintenance') {
    return {
      pageName: 'Service Status',
      greeting:
        'If the backend server is unavailable, you can still browse the landing page and check service status.',
      starters: [
        'What works when offline?',
        'Explore privately',
        'Where is the support center?',
      ],
    };
  }
  return {
    pageName: 'Landing Page',
    greeting:
      'Hi! I am CareerPilot Guide. I can explain how CareerPilot works, recommend where to start, take you to any stream or feature, or run a quick guided tour.',
    starters: [
      'What is CareerPilot?',
      'Where should I start?',
      'What are the available academic streams?',
      'Show me around the website',
      ...(isAuthenticated ? ['Open my dashboard'] : ['Explore careers without an account']),
    ],
  };
}
