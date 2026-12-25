import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink } from 'lucide-react';
import heroArtwork from '../../assets/manga/hero-student.webp';
import ProgressiveImage from '../common/ProgressiveImage';

/**
 * Verified illustrative workflow fixtures reflecting backend/guidance.py rules.
 * No fabricated compatibility percentages or unverified live AI claims.
 */
const TASK_DEMOS = [
  {
    id: 'pcm',
    label: 'Math',
    quote: '“I enjoy mathematics, coding and solving problems.”',
    career: 'Software development',
    stream: 'PCM',
    color: '#2448D8',
    textColor: '#FFFFFF',
    reasoning: 'Matches goal “solving problems” and interests “mathematics” & “coding”. Marks and budget stay separate.',
    pathway: 'BCA / B.Tech CS · IGNOU BCA syllabus (BCS-053)',
  },
  {
    id: 'pcb',
    label: 'Biology',
    quote: '“I want to study biology and help patients directly.”',
    career: 'Clinical medicine',
    stream: 'PCB',
    color: '#397D54',
    textColor: '#FFFFFF',
    reasoning: 'Matches interest “help patients” and subject “biology”. Conflict check excludes fields you mark to avoid.',
    pathway: 'MBBS / B.Sc. Nursing · NTA NEET UG bulletin',
  },
  {
    id: 'commerce',
    label: 'Business',
    quote: '“I like accounting, auditing and business strategy.”',
    career: 'Accounting & auditing',
    stream: 'Commerce',
    color: '#F4C430',
    textColor: '#171717',
    reasoning: 'Matches career goal “auditing” and interest “business strategy”. Subject alone never forces a match.',
    pathway: 'B.Com / CA Foundation · ICAI syllabus',
  },
];

export default function Hero() {
  const [selectedId, setSelectedId] = useState('pcm');
  const demo = TASK_DEMOS.find((d) => d.id === selectedId) || TASK_DEMOS[0];

  return (
    <section
      data-tour="hero-intro"
      className="relative w-full bg-[#171717] text-[#F5F3ED] border-b-[2px] border-[#171717] dark:border-[#303030] overflow-x-clip"
    >
      <div className="shell-fluid pt-8 pb-14 sm:pt-10 sm:pb-12 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left: Oversized Editorial Serif Headline + Single Dominant CTA */}
          <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
            <div className="space-y-1.5">
              <h1
                className="font-serif font-semibold text-[#F5F3ED] leading-[0.98] tracking-[-0.03em]"
                style={{ fontSize: 'clamp(2.75rem, 5.7vw, 5.5rem)' }}
              >
                Your future isn’t written yet.
              </h1>
              <p
                className="font-serif italic font-medium text-[#F4C430] leading-[1.06]"
                style={{ fontSize: 'clamp(1.9rem, 3.4vw, 3rem)' }}
              >
                Find your path.
              </p>
            </div>

            <p className="text-base sm:text-lg text-[#D8D5CE] leading-[1.6] max-w-[46ch]">
              Discover suitable careers after Class 12. Understand why they match your strengths and explore the education needed to pursue them.
            </p>

            {/* Single Dominant Primary CTA + Restrained Text Link */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4 pt-2">
              <Link
                data-tour="start-assessment"
                to="/assessment"
                className="group inline-flex items-center justify-center gap-2.5 px-7 py-4 bg-[#F4C430] hover:bg-[#e5b522] text-[#171717] border-[1.5px] border-[#F5F3ED] rounded-[2px] text-base font-bold transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 min-h-[52px]"
              >
                <span>Start Assessment</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5] transition-transform duration-150 group-hover:translate-x-1" />
              </Link>

              <Link
                data-tour="explore-careers"
                to="/explore"
                className="group inline-flex items-center gap-1.5 text-base font-medium text-[#F5F3ED] hover:text-[#F4C430] border-b border-white/40 hover:border-[#F4C430] pb-1 transition-colors min-h-[44px]"
              >
                <span>Explore Careers</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          {/* Right: Cohesive Editorial Spread (Illustration + Overlapping Inset) */}
          <div className="lg:col-span-6 flex flex-col min-w-0">
            <div className="border-[1.5px] border-[#F5F3ED] bg-[#F5F3ED] overflow-hidden">
              <ProgressiveImage
                src={heroArtwork}
                alt="Editorial manga ink illustration of an Indian Class 12 student at a drafting desk beside a brass compass looking toward branching career pathways"
                width={1200}
                height={675}
                aspect="aspect-[16/10] sm:aspect-[16/9]"
                imgClassName="object-[25%_20%]"
                priority
              />
            </div>

            {/* Editorial Recommendation Inset overlapping cleanly into print plate */}
            <div className="mt-3 lg:-mt-12 lg:mx-4 relative z-10 border-[1.5px] border-[#171717] bg-[#F5F3ED] text-[#171717] p-4 sm:p-5 space-y-3 shadow-panel">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#D8D5CE] flex-wrap">
                <span className="font-mono text-xs font-semibold text-[#555555]">
                  Live workflow · Illustrative
                </span>
                <div className="flex items-center gap-1.5" role="tablist" aria-label="Try a sample student response">
                  {TASK_DEMOS.map((item) => {
                    const active = item.id === selectedId;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSelectedId(item.id)}
                        className={`px-2.5 py-1 text-xs font-mono font-semibold border cursor-pointer transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-[#2448D8] text-white border-[#171717]'
                            : 'bg-white text-[#171717] border-[#D8D5CE] hover:border-[#171717]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div key={demo.id} className="space-y-2 animate-fade-in">
                <p className="font-serif italic text-base text-[#171717] leading-snug">
                  {demo.quote}
                </p>

                <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#D8D5CE]">
                  <span className="font-serif font-semibold text-[22px] text-[#171717] leading-tight">
                    {demo.career}
                  </span>
                  <span
                    className="px-2 py-0.5 text-xs font-mono font-bold border border-[#171717] shrink-0"
                    style={{ backgroundColor: demo.color, color: demo.textColor }}
                  >
                    {demo.stream}
                  </span>
                </div>

                <p className="text-sm text-[#444444] leading-relaxed">
                  {demo.reasoning}
                </p>

                <div className="pt-2 border-t border-[#D8D5CE] flex items-center justify-between gap-2 text-xs font-mono">
                  <span className="text-[#171717] font-medium truncate">{demo.pathway}</span>
                  <Link
                    to="/demo"
                    className="inline-flex items-center gap-1 text-[#2448D8] font-semibold hover:underline shrink-0"
                  >
                    <span>Report</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
