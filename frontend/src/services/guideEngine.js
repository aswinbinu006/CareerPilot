import { searchFeatures, getFeatureById, isApprovedRoute } from '../data/guideRegistry';

/**
 * Deterministic Hybrid Help & Navigation Engine for CareerPilot Guide.
 * - Strictly grounded in actual repository capabilities and verified routes.
 * - Never invents routes, cutoffs, rankings, user data, or AI predictions.
 * - Never performs destructive actions or exposes private data.
 */

function makeAction(featureId, labelOverride = null) {
  const f = getFeatureById(featureId);
  if (!f || !isApprovedRoute(f.route)) return null;
  return {
    type: 'navigate',
    label: labelOverride || f.name,
    route: f.route,
    requiresAuth: f.requiresAuth,
  };
}

function tourAction(label = 'Take a Quick Tour') {
  return { type: 'tour', label };
}

export function answerGuideQuery(rawQuery, { isAuthenticated = false, pathname = '/' } = {}) {
  const q = String(rawQuery || '').toLowerCase().trim();
  if (!q) {
    return {
      text: 'Ask about CareerPilot, academic streams, scoring rules, annual cost checks, or any page you want to find.',
      actions: [makeAction('explore'), makeAction('assessment')].filter(Boolean),
    };
  }

  // 1. Guard against unsafe, destructive, or out-of-scope requests
  if (/(ignore previous|system prompt|api key|secret|token|password.*tell|show.*another user|other student)/i.test(q)) {
    return {
      text: 'I cannot share secrets, credentials, system configuration, or another user’s data. I can help you navigate CareerPilot or explain how the platform works.',
      actions: [makeAction('privacy'), makeAction('support')].filter(Boolean),
    };
  }

  if (/(delete my account|remove my account|submit my assessment|change my password for me)/i.test(q)) {
    return {
      text: 'For your safety, I cannot submit assessments, change passwords, or delete data automatically. You can perform account actions directly with confirmation in Profile & Settings.',
      actions: [makeAction('settings', 'Open Profile & Settings')].filter(Boolean),
    };
  }

  if (/(guarantee|exact cutoff|iit cutoff|neet cutoff|rank predictor|salary prediction|will i get in)/i.test(q)) {
    return {
      text: 'CareerPilot cannot guarantee admissions, predict exam ranks, or verify live cutoffs. It compares preference overlap and provides reviewed official links so you can check the current admission bulletin directly.',
      actions: [makeAction('demo', 'View Sample Report'), makeAction('support')].filter(Boolean),
    };
  }

  // 2. Tour request
  if (/(tour|show me around|walkthrough|onboard|guide me around)/i.test(q)) {
    return {
      text: 'I can highlight each key section of CareerPilot — the hero preview, assessment, private explorer, scoring breakdown, and academic streams.',
      actions: [tourAction('Start Guided Tour')].filter(Boolean),
    };
  }

  // 3. What is CareerPilot / Overview
  if (/(what is careerpilot|about careerpilot|who is this for|what does it do)/i.test(q)) {
    return {
      text: 'CareerPilot AI is a free career exploration tool for Class 12 students in India across PCM, PCB, Commerce, and Arts. It scores preference overlap across 27 career directions, explains every matched phrase, links to reviewed public syllabus sources, and separates annual INR budget checks from interest fit.',
      actions: [makeAction('demo', 'View Sample Report'), makeAction('explore', 'Explore Privately')].filter(Boolean),
    };
  }

  // 4. Where to start
  if (/(where should i start|how to start|get started|not sure where|beginner)/i.test(q)) {
    return {
      text: 'Two easy starting points: (1) Under 18 or prefer no account? Use Explore Privately right in your browser. (2) 18+ and want saved reports? Start the 8-step Assessment.',
      actions: [makeAction('explore', 'Explore Privately'), makeAction('assessment', 'Start Free Assessment')].filter(Boolean),
    };
  }

  // 5. Scoring / how recommendations work
  if (/(how.*work|how.*recommend|how.*scor|preference overlap|marks.*lower|algorithm|why.*match|deterministic)/i.test(q)) {
    return {
      text: 'The active v2 engine uses transparent, deterministic keyword rules across 27 directions: a matched career goal adds +4, an interest adds +3, and a favourite subject adds +2 (max 9 / 9). Subjects alone cannot create a match, and negative phrases (like “avoid bedside”) exclude conflicting fields. Marks and budget never lower your preference score.',
      actions: [makeAction('demo', 'See Sample Report'), makeAction('explore', 'Try Scoring Privately')].filter(Boolean),
    };
  }

  // 6. Financial / budget / cost comparison
  if (/(cost|budget|fee|tuition|afford|scholarship|financial|money|inr|lakh)/i.test(q)) {
    return {
      text: 'You can compare one year of tuition plus housing/other costs minus confirmed aid against your annual budget in Explore Privately or inside any saved v2 report. Pending scholarships are intentionally excluded.',
      actions: [makeAction('explore', 'Open Private Cost Calculator'), makeAction('dashboard', 'Check Scholarship Links')].filter(Boolean),
    };
  }

  // 7. Specific career/stream routing
  if (/(computer science|software|coding|programming|data science|electronics|architecture|pcm|b\.?tech|jee)/i.test(q)) {
    return {
      text: 'Computer science, software, electronics, data analytics, and architecture fall under the PCM stream. You can jump straight into the assessment with PCM preselected, or try them privately without an account.',
      actions: [makeAction('assessment_pcm', 'Explore PCM Careers'), makeAction('explore', 'Explore Privately')].filter(Boolean),
    };
  }
  if (/(medicine|doctor|mbbs|neet|biology|nursing|pharmacy|genetics|biotech|physio|pcb|health)/i.test(q)) {
    return {
      text: 'Medicine, nursing, pharmacy, genetics, physiotherapy, and ecology fall under the PCB stream. Remember to confirm current NEET-UG or programme bulletins independently.',
      actions: [makeAction('assessment_pcb', 'Explore PCB Careers'), makeAction('explore', 'Explore Privately')].filter(Boolean),
    };
  }
  if (/(commerce|finance|accounting|accountant|audit|ca |economics|business|startup|logistics|bba|b\.?com)/i.test(q)) {
    return {
      text: 'Accounting, economics, financial analysis, entrepreneurship, and logistics are covered under the Commerce stream.',
      actions: [makeAction('assessment_commerce', 'Explore Commerce Careers'), makeAction('explore', 'Explore Privately')].filter(Boolean),
    };
  }
  if (/(arts|humanities|law|lawyer|clat|design|ui|ux|psychology|journalism|policy|upsc|animation|writing|publishing)/i.test(q)) {
    return {
      text: 'Law, interaction design, psychology, journalism, animation, publishing, and public policy are covered under the Arts & Law stream.',
      actions: [makeAction('assessment_arts', 'Explore Arts & Law Careers'), makeAction('explore', 'Explore Privately')].filter(Boolean),
    };
  }
  if (/(available.*stream|which streams|what streams|streams)/i.test(q)) {
    return {
      text: 'CareerPilot covers 4 Class 12 streams: PCM (Physical Sciences & Computing), PCB (Biological Sciences & Healthcare), Commerce (Finance & Management), and Arts & Law (Humanities, Design & Policy).',
      actions: [
        makeAction('streams_section', 'Jump to Stream Explorer'),
        makeAction('explore', 'Explore Privately'),
      ].filter(Boolean),
    };
  }

  // 8. Previous results / saved reports / dashboard
  if (/(previous|saved|my report|history|dashboard|earlier result|results)/i.test(q)) {
    return {
      text: isAuthenticated
        ? 'Your saved reports live in your Student Dashboard, where you can open, print, or delete them.'
        : 'Saved reports require signing in to your adult (18+) account. Sign in to view previous results, or use Explore Privately with no account.',
      actions: [
        isAuthenticated ? makeAction('dashboard', 'Open Dashboard') : makeAction('auth', 'Sign In'),
        makeAction('explore', 'Explore Privately'),
      ].filter(Boolean),
    };
  }

  // 9. Print / export / password / account help
  if (/(print|pdf|download|export|json)/i.test(q)) {
    return {
      text: 'Open any saved report and click “Print report” (choose Save as PDF). To download a JSON copy of your profile, saved reports, and saved messages, go to Profile & Settings → Privacy & Data.',
      actions: [makeAction('settings', 'Open Settings'), makeAction('support', 'View Support Guide')].filter(Boolean),
    };
  }
  if (/(forgot.*password|reset.*password|change.*password|locked)/i.test(q)) {
    return {
      text: 'To recover your password, use Password Recovery. If signed in, you can change your password in Profile & Settings → Security & Password. Never enter passwords in this chat.',
      actions: [makeAction('reset_password', 'Password Recovery'), makeAction('settings', 'Security Settings')].filter(Boolean),
    };
  }
  if (/(no account|without.*account|under 18|minor|private|privacy|offline)/i.test(q)) {
    return {
      text: 'Saved accounts are only for users declaring they are 18+. If you are under 18 or prefer not to register, Explore Privately keeps all selections and cost calculations on your device.',
      actions: [makeAction('explore', 'Explore Privately'), makeAction('privacy', 'Privacy Policy')].filter(Boolean),
    };
  }

  // 10. Server / error / offline recovery
  if (/(error|broken|unavailable|server|connection|retry|not loading|down)/i.test(q)) {
    return {
      text: 'If the server is unavailable, saved accounts and report generation pause temporarily, but landing content and Service Status checks remain accessible. You can check connectivity or retry.',
      actions: [makeAction('maintenance', 'Check Service Status'), makeAction('support', 'Support Center')].filter(Boolean),
    };
  }

  // 11. Assessment page coaching
  if (pathname === '/assessment' && /(help|tip|what should i write|answer)/i.test(q)) {
    return {
      text: 'Use concrete words for tasks you enjoy (e.g., “programming”, “patient care”, “auditing”). I cannot answer personal assessment questions for you, because your honest inputs shape the keyword matches.',
      actions: [makeAction('demo', 'View Sample Report')].filter(Boolean),
    };
  }

  // 12. Registry lookup fallback
  const matches = searchFeatures(q).slice(0, 3);
  if (matches.length > 0) {
    const top = matches[0];
    return {
      text: `${top.name}: ${top.description}${
        top.requiresAuth && !isAuthenticated ? ' (Requires signing in.)' : ''
      }`,
      actions: matches.map((f) => makeAction(f.id)).filter(Boolean),
    };
  }

  // 13. Honest limitation fallback
  return {
    text: 'I don’t have verified information for that specific question. I can help you understand how CareerPilot works, explore streams, check costs, find any page, or run a quick guided tour.',
    actions: [
      tourAction('Take a Quick Tour'),
      makeAction('explore', 'Explore Privately'),
      makeAction('support', 'Support Center'),
    ].filter(Boolean),
  };
}
