import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, Compass } from 'lucide-react';

export default function Footer() {
  const columns = [
    {
      title: 'Publication',
      links: [
        { label: 'The Crossroads', to: '/#crossroads' },
        { label: 'Career Intelligence', to: '/#intelligence' },
        { label: 'Process', to: '/#how-it-works' },
        { label: 'Sample Report', to: '/demo' },
        { label: 'Explore Privately', to: '/explore' },
      ],
    },
    {
      title: 'Streams',
      links: [
        { label: 'PCM', to: '/assessment?stream=pcm' },
        { label: 'PCB', to: '/assessment?stream=pcb' },
        { label: 'Commerce', to: '/assessment?stream=commerce' },
        { label: 'Arts & Law', to: '/assessment?stream=arts' },
      ],
    },
    {
      title: 'Support',
      links: [
        { label: 'FAQ', to: '/#faq' },
        { label: 'Support Center', to: '/support' },
        { label: 'Contact', to: '/contact' },
        { label: 'Service Status', to: '/maintenance' },
      ],
    },
    {
      title: 'Legal',
      links: [
        { label: 'Privacy Policy', to: '/privacy' },
        { label: 'Terms & Conditions', to: '/terms' },
        { label: 'Cookie Preferences', to: '/cookies' },
        { label: 'Account Settings', to: '/settings' },
      ],
    },
  ];

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="w-full bg-[#171717] text-[#F5F3ED] border-t-[2px] border-[#171717] dark:border-[#303030] no-print mt-auto">
      <div className="shell-fluid py-12 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-10 pb-10 border-b border-white/15">
          {/* End Credits Masthead Column */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <span className="w-8 h-8 rounded-[2px] bg-[#2448D8] border-[1.5px] border-white/30 flex items-center justify-center text-[#F4C430]">
                <Compass className="w-4 h-4 stroke-[2.2]" />
              </span>
              <span className="font-serif text-[20px] font-bold tracking-[-0.02em] text-white">
                CareerPilot
              </span>
            </Link>
            <p className="text-sm text-[#D8D5CE] max-w-[34ch] leading-relaxed">
              An editorial Class 12 career intelligence guide for India. Compare 27 paths transparently with reviewed public references.
            </p>
            <p className="font-mono text-xs text-[#F4C430]">
              End credits · Free · No ads
            </p>
          </div>

          {/* Structured Editorial Link Columns */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-8">
            {columns.map((col) => (
              <div key={col.title}>
                <h3 className="chapter-label text-[#F4C430] mb-3.5">{col.title}</h3>
                <ul className="space-y-2 text-sm text-[#D8D5CE]">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="hover:text-white transition-colors inline-block py-0.5 focus-visible:outline-none focus-visible:underline"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Utility Rule */}
        <div className="pt-6 pb-10 sm:pb-0 sm:pr-44 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs font-mono text-[#D8D5CE]">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
            <span>&copy; {new Date().getFullYear()} CareerPilot AI</span>
            <span className="hidden sm:inline text-white/25" aria-hidden="true">|</span>
            <span>Verify dates, fees &amp; eligibility on official portals.</span>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] border border-white/25 hover:border-[#F4C430] hover:text-[#F4C430] text-white text-xs font-mono transition-colors cursor-pointer"
          >
            <span>Top</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
