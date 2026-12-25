import React, { useMemo } from 'react';
import { Layers, Terminal, BookMarked, Activity, Scale, Briefcase, Zap } from 'lucide-react';
import { extractSkillsFromMarkdown } from '../../utils/pathwayParser';

export default function SkillsRoadmap({ recommendation, markdownContent = '', stream = '' }) {
  const degree = (recommendation?.recommended_degree || '').toLowerCase();
  const streamLower = (stream || recommendation?.career_stream || '').toLowerCase();

  const dynamicSkills = useMemo(() => {
    const rawCats = extractSkillsFromMarkdown(markdownContent);
    const defaultIcons = [Activity, Layers, BookMarked, Briefcase, Zap];
    return rawCats.map((cat, idx) => ({
      ...cat,
      icon: defaultIcons[idx % defaultIcons.length],
    }));
  }, [markdownContent]);

  const getStreamSkills = () => {
    // 1. PCB / Medicine, Life Sciences & Healthcare
    if (streamLower.includes('pcb') || degree.includes('mbbs') || degree.includes('bds') || degree.includes('b.pharm') || degree.includes('biology') || degree.includes('biotech') || degree.includes('medicine')) {
      return [
        {
          icon: Activity,
          category: 'Clinical Diagnostic Competencies',
          skills: ['Cadaveric Anatomy', 'Systemic Histopathology', 'Microbial Staining', 'Pharmacokinetics'],
          desc: 'Core physiological and pathological laboratory foundations required for patient diagnosis.',
        },
        {
          icon: Layers,
          category: 'Clinical Procedures & Emergency Care',
          skills: ['Physical Examination', 'Venipuncture & Asepsis', 'BLS / ACLS Protocol', 'ECG Interpretation'],
          desc: 'Essential hands-on hospital procedures and acute patient stabilization methodologies.',
        },
        {
          icon: BookMarked,
          category: 'Medical Ethics & Patient Communication',
          skills: ['Informed Consent', 'Biomedical Ethics', 'Patient History Taking', 'Epidemiological Analysis'],
          desc: 'Vital for compassionate healthcare delivery, clinical trials, and medical council compliance.',
        },
      ];
    }

    // 2. Commerce, Finance, Corporate Law & Management
    if (streamLower.includes('commerce') || degree.includes('b.com') || degree.includes('bba') || degree.includes('finance') || degree.includes('economics') || degree.includes('ca') || degree.includes('accounting')) {
      return [
        {
          icon: Briefcase,
          category: 'Quantitative & Financial Modeling',
          skills: ['Discounted Cash Flow (DCF)', 'Financial Statement Modeling', 'Advanced Excel / PowerBI', 'Ratio Analysis'],
          desc: 'Rigorous quantitative frameworks for corporate valuation, equity research, and investment banking.',
        },
        {
          icon: Layers,
          category: 'Accounting Standards & Regulatory Tax',
          skills: ['Ind AS / IFRS Standards', 'Direct & Indirect GST Tax', 'Statutory Auditing', 'ERP (SAP/Tally)'],
          desc: 'Core regulatory and corporate financial governance skills demanded by Big 4 and multinational firms.',
        },
        {
          icon: BookMarked,
          category: 'Strategic Negotiation & Executive Advisory',
          skills: ['M&A Deal Diligence', 'Corporate Presentation', 'Risk Management', 'Capital Budgeting'],
          desc: 'Leadership competencies essential for senior financial analyst and consulting tracks.',
        },
      ];
    }

    // 3. Arts, Humanities, Law & Media
    if (streamLower.includes('arts') || streamLower.includes('humanities') || degree.includes('law') || degree.includes('b.a') || degree.includes('ll.b') || degree.includes('design') || degree.includes('psychology') || degree.includes('journalism')) {
      return [
        {
          icon: Scale,
          category: 'Legal Analysis & Constitutional Research',
          skills: ['Statutory Interpretation', 'Case Law Precedent Analysis', 'SCC Online / Manupatra', 'Legal Drafting'],
          desc: 'Foundational analytical methods for litigation drafting, appellate briefs, and judicial research.',
        },
        {
          icon: Layers,
          category: 'Public Policy & Qualitative Investigation',
          skills: ['Policy Impact Assessment', 'Ethnographic Fieldwork', 'Data Synthesis', 'Legislative Drafting'],
          desc: 'Methodologies utilized by premier think tanks, governmental bodies, and international NGOs.',
        },
        {
          icon: BookMarked,
          category: 'Advocacy & Strategic Persuasion',
          skills: ['Appellate Oral Advocacy', 'Public Discourse', 'Conflict Mediation', 'Ethical Governance'],
          desc: 'High-impact communication required for courtroom litigation, public defense, and media leadership.',
        },
      ];
    }

    // 4. Engineering, Computer Science & Physical Sciences (PCM)
    return [
      {
        icon: Terminal,
        category: 'Systems & Algorithmic Engineering',
        skills: ['Data Structures & Algorithms', 'System Architecture', 'Version Control (Git)', 'Linux Toolchains'],
        desc: 'Fundamental problem-solving and software architecture required across modern engineering industries.',
      },
      {
        icon: Layers,
        category: 'Domain & Hardware Simulation Toolchains',
        skills: ['CAD/CAE Modeling', 'Embedded Interfaces', 'Distributed Cloud Systems', 'Test Automation'],
        desc: 'Applied industrial workflows that bridge academic theory with scalable production deployments.',
      },
      {
        icon: BookMarked,
        category: 'Engineering Management & Technical Defense',
        skills: ['Design Documentation', 'Peer Code/CAD Review', 'Agile Methodologies', 'Technical Presentation'],
        desc: 'Essential for collaborating within cross-functional research laboratories and global engineering teams.',
      },
    ];
  };

  const skillCategories = dynamicSkills.length > 0 ? dynamicSkills : getStreamSkills();

  return (
    <section className="w-full p-6 rounded-xl bg-surface border border-borderMuted shadow-subtle space-y-5">
      <div className="space-y-1">
        <p className="text-[12px] font-semibold text-accent">Skills</p>
        <h3 className="text-[20px] font-semibold tracking-[-0.02em] text-textPrimary">
          Core competencies to build
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {skillCategories.map((cat, idx) => {
          const Icon = cat.icon;
          return (
            <div
              key={idx}
              className="p-4 rounded-lg bg-surfaceLight border border-borderMuted flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="w-8 h-8 rounded-md bg-surface border border-borderMuted flex items-center justify-center text-accent mb-3">
                  <Icon className="w-4 h-4 stroke-[1.75]" />
                </div>
                <h4 className="text-[15px] font-semibold text-textPrimary mb-1.5">
                  {cat.category}
                </h4>
                <p className="text-[13px] text-textSecondary leading-relaxed mb-3">
                  {cat.desc}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {cat.skills.map((s, i) => (
                    <span
                      key={i}
                      className="text-[12px] px-2 py-0.5 rounded-md bg-surface border border-borderMuted text-textPrimary"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
