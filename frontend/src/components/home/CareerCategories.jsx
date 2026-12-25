import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import pcmArt from '../../assets/manga/stream-pcm.webp';
import pcbArt from '../../assets/manga/stream-pcb.webp';
import commerceArt from '../../assets/manga/stream-commerce.webp';
import artsArt from '../../assets/manga/stream-arts.webp';
import ProgressiveImage from '../common/ProgressiveImage';
import { useSlidingIndicator } from '../../hooks/useGSAPReveal';

export default function CareerCategories() {
  const [selectedTab, setSelectedTab] = useState('all');
  const { containerRef: tabRef, register, indicatorStyle } = useSlidingIndicator(selectedTab);

  const streams = [
    {
      id: 'pcm',
      code: 'PCM',
      subtitle: 'Engineering, computing & mathematics',
      paths: 'Software, Electronics, Data, Architecture',
      color: '#2448D8',
      img: pcmArt,
      alt: 'Manga illustration of an Indian engineering student sketching at a drafting table with laptop and circuits',
    },
    {
      id: 'pcb',
      code: 'PCB',
      subtitle: 'Biology, medicine & life sciences',
      paths: 'Medicine, Nursing, Pharmacy, Genetics',
      color: '#397D54',
      img: pcbArt,
      alt: 'Manga illustration of a student inspecting specimens through a microscope surrounded by botanical leaves and DNA sketches',
    },
    {
      id: 'commerce',
      code: 'Commerce',
      subtitle: 'Business, economics & finance',
      paths: 'Accounting, Economics, Finance, Logistics',
      color: '#F4C430',
      img: commerceArt,
      alt: 'Manga illustration of a student auditing accounting ledgers beside a city skyline and brass balance scale',
    },
    {
      id: 'arts',
      code: 'Arts & Law',
      subtitle: 'Humanities, design & legal studies',
      paths: 'Law, Design, Psychology, Public Policy',
      color: '#B9363E',
      img: artsArt,
      alt: 'Manga illustration of a student sketching with a fountain pen beside courthouse columns, camera, and studio brushes',
    },
  ];

  const tabs = [
    { id: 'all', label: 'All' },
    { id: 'pcm', label: 'PCM' },
    { id: 'pcb', label: 'PCB' },
    { id: 'commerce', label: 'Commerce' },
    { id: 'arts', label: 'Arts & Law' },
  ];

  const filtered =
    selectedTab === 'all' ? streams : streams.filter((s) => s.id === selectedTab);

  return (
    <section
      id="streams"
      data-tour="stream-explorer"
      className="w-full py-12 sm:py-16 bg-surface border-b-[1.5px] border-borderStrong"
    >
      <div className="shell-fluid">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8">
          <h2
            className="font-serif font-semibold text-textPrimary leading-[1.06] tracking-[-0.025em]"
            style={{ fontSize: 'clamp(2.1rem, 3.8vw, 3.5rem)' }}
          >
            Four streams. <span className="italic">Many futures.</span>
          </h2>

          <div
            ref={tabRef}
            role="tablist"
            aria-label="Filter academic streams"
            className="relative inline-flex items-center p-1 bg-background border-[1.5px] border-borderStrong shadow-panel-sm self-start lg:self-end overflow-x-auto max-w-full no-scrollbar"
          >
            <span
              aria-hidden="true"
              className="absolute top-1 bottom-1 bg-[#171717] dark:bg-[#2448D8] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                opacity: indicatorStyle.opacity,
                left: indicatorStyle.left,
                width: indicatorStyle.width,
              }}
            />
            {tabs.map((tab) => {
              const isActive = selectedTab === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={register(tab.id)}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedTab(tab.id)}
                  className={`relative z-10 px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    isActive ? 'text-white font-semibold' : 'text-textPrimary hover:text-accent'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Chapter-Cover Stream Panels */}
        <div
          key={selectedTab}
          className={`grid gap-5 ${
            filtered.length === 1
              ? 'grid-cols-1 max-w-md'
              : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4'
          }`}
        >
          {filtered.map((stream, idx) => (
            <article
              key={stream.id}
              className="group manga-panel card-lift flex flex-col justify-between bg-background overflow-hidden animate-fade-in"
            >
              <div>
                <div
                  className="px-4 py-1.5 border-b-[1.5px] border-[#171717] flex items-center justify-between text-xs font-mono font-semibold"
                  style={{
                    backgroundColor: stream.color,
                    color: stream.id === 'commerce' ? '#171717' : '#FFFFFF',
                  }}
                >
                  <span>CH. 0{idx + 1}</span>
                  <span>{stream.code}</span>
                </div>

                {/* Full-Bleed Manga Chapter-Cover Illustration */}
                <div className="border-b-[1.5px] border-borderStrong overflow-hidden">
                  <ProgressiveImage
                    src={stream.img}
                    alt={stream.alt}
                    width={840}
                    height={473}
                    aspect="aspect-[16/9]"
                    imgClassName="object-[center_18%] transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>

                <div className="relative z-10 p-5 space-y-2 bg-surface">
                  <h3 className="font-serif font-semibold text-[28px] text-textPrimary leading-none">
                    {stream.code}
                  </h3>
                  <p className="text-sm font-medium text-textPrimary leading-snug">
                    {stream.subtitle}
                  </p>
                  <p className="text-xs font-mono text-textMuted pt-1 leading-relaxed">
                    {stream.paths}
                  </p>
                </div>
              </div>

              <Link
                to={`/assessment?stream=${stream.id}`}
                className="px-5 py-3.5 border-t-[1.5px] border-borderStrong bg-surface hover:bg-secondary flex items-center justify-between text-sm font-semibold text-textPrimary group-hover:text-accent transition-colors min-h-[44px]"
              >
                <span>Explore Stream</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
