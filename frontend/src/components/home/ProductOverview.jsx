import React from 'react';
import crossroadsArtwork from '../../assets/manga/crossroads.webp';
import ProgressiveImage from '../common/ProgressiveImage';

export default function ProductOverview() {
  const concerns = [
    { q: 'Which career suits my strengths?', tag: '01' },
    { q: 'Which academic pathway should I choose?', tag: '02' },
    { q: 'Why should I pursue a particular career?', tag: '03' },
    { q: 'Can my family afford the required education?', tag: '04' },
  ];

  return (
    <section
      id="crossroads"
      className="w-full py-12 sm:py-16 bg-background border-b-[1.5px] border-borderStrong"
    >
      <div className="shell-fluid">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left: Editorial Heading, Restrained Dialogue & Solution */}
          <div className="lg:col-span-5 space-y-6">
            <h2
              className="font-serif font-semibold text-textPrimary leading-[1.06] tracking-[-0.025em]"
              style={{ fontSize: 'clamp(2.1rem, 3.8vw, 3.5rem)' }}
            >
              Too many choices. <span className="italic">Too little clarity.</span>
            </h2>

            <div className="divide-y divide-borderMuted border-t border-b border-borderMuted">
              {concerns.map((item) => (
                <p
                  key={item.tag}
                  className="py-2.5 flex items-baseline gap-3 font-serif italic text-[18px] sm:text-[20px] text-textPrimary leading-snug"
                >
                  <span className="font-mono not-italic text-xs font-semibold text-accent shrink-0">
                    {item.tag}
                  </span>
                  <span>“{item.q}”</span>
                </p>
              ))}
            </div>

            <p className="text-base text-textSecondary leading-[1.65] max-w-[50ch]">
              CareerPilot brings together personal assessments, explainable recommendations, academic pathways, and education-cost checks in one structured view.
            </p>
          </div>

          {/* Right: Integrated Crossroads Scene with Editorial Speech Annotation */}
          <div className="lg:col-span-7 relative">
            <div className="manga-panel overflow-hidden">
              <ProgressiveImage
                src={crossroadsArtwork}
                alt="Manga ink illustration of a Class 12 student hugging notebooks at a city crossroads gazing up at blank directional arrows"
                width={1000}
                height={750}
                aspect="aspect-[4/3]"
              />
            </div>
            {/* Integrated Editorial Callout in Bottom Margin */}
            <div className="mt-3 sm:mt-0 sm:absolute sm:bottom-4 sm:left-4 sm:max-w-[290px] speech-bubble px-3.5 py-2.5 bg-surface text-textPrimary">
              <p className="font-serif italic text-sm leading-snug">
                “Four streams ahead — which direction fits what I enjoy and can afford?”
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
