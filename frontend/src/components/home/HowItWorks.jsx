import React from 'react';
import panel1 from '../../assets/manga/panel-1-assess.webp';
import panel2 from '../../assets/manga/panel-2-discover.webp';
import panel3 from '../../assets/manga/panel-3-understand.webp';
import panel4 from '../../assets/manga/panel-4-plan.webp';
import ProgressiveImage from '../common/ProgressiveImage';

export default function HowItWorks() {
  const panels = [
    {
      num: '01',
      title: 'Assess',
      caption: 'Identify your interests, strengths, and stream.',
      bubble: '“What do I actually enjoy?”',
      img: panel1,
      alt: 'Student writing strengths and interests in a notebook under a glowing desk lamp',
      accent: '#2448D8',
      fg: '#FFFFFF',
    },
    {
      num: '02',
      title: 'Discover',
      caption: 'Spread out ranked career options from 27 paths.',
      bubble: '“So many real options!”',
      img: panel2,
      alt: 'Student excitedly spreading career cards and blueprints across a desk',
      accent: '#F4C430',
      fg: '#171717',
    },
    {
      num: '03',
      title: 'Understand',
      caption: 'Trace every recommendation to your answers.',
      bubble: '“Every match shows why.”',
      img: panel3,
      alt: 'Student inspecting matching logic arrows with a magnifying glass',
      accent: '#397D54',
      fg: '#FFFFFF',
    },
    {
      num: '04',
      title: 'Plan',
      caption: 'Chart education pathways and annual INR costs.',
      bubble: '“Now I have a plan.”',
      img: panel4,
      alt: 'Student drawing a stepped pathway roadmap beside a brass compass and ledgers',
      accent: '#B9363E',
      fg: '#FFFFFF',
    },
  ];

  return (
    <section
      id="how-it-works"
      data-tour="how-it-works"
      className="w-full py-12 sm:py-16 bg-background border-b-[1.5px] border-borderStrong"
    >
      <div className="shell-fluid">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <h2
            className="font-serif font-semibold text-textPrimary leading-[1.06] tracking-[-0.025em]"
            style={{ fontSize: 'clamp(2.1rem, 3.8vw, 3.5rem)' }}
          >
            Four panels. <span className="italic">One clear plan.</span>
          </h2>
          <span className="font-mono text-xs text-textMuted">Read left to right →</span>
        </div>

        {/* Genuine 4-Panel Manga Storyboard Spread */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 lg:gap-4">
          {panels.map((panel) => (
            <article
              key={panel.num}
              className="manga-panel bg-surface flex flex-col overflow-hidden"
            >
              {/* Illustrated Manga Panel Frame */}
              <div className="relative border-b-[1.5px] border-borderStrong overflow-hidden">
                <ProgressiveImage
                  src={panel.img}
                  alt={panel.alt}
                  width={840}
                  height={630}
                  aspect="aspect-[4/3]"
                  imgClassName="object-top"
                />
                {/* Crisp Corner Panel Number */}
                <span
                  className="absolute top-2.5 left-2.5 px-2 py-0.5 border-[1.5px] border-[#171717] font-mono text-xs font-bold shadow-panel-sm"
                  style={{ backgroundColor: panel.accent, color: panel.fg }}
                >
                  {panel.num}
                </span>
                {/* Subtle Restrained Manga Speech Caption */}
                <span className="absolute bottom-2.5 right-2.5 max-w-[82%] px-2.5 py-1 bg-white/95 text-[#171717] border-[1.5px] border-[#171717] font-serif italic text-xs leading-tight shadow-panel-sm">
                  {panel.bubble}
                </span>
              </div>

              {/* Panel Caption */}
              <div className="p-4 space-y-1 flex-1 bg-surface">
                <h3 className="font-serif font-semibold text-[24px] text-textPrimary leading-tight">
                  {panel.title}
                </h3>
                <p className="text-sm text-textSecondary leading-snug">{panel.caption}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
