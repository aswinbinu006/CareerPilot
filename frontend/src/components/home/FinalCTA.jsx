import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import compassEmblem from '../../assets/manga/compass-emblem.webp';
import ProgressiveImage from '../common/ProgressiveImage';

export default function FinalCTA() {
  return (
    <section className="w-full py-12 sm:py-16 bg-[#2448D8] text-white border-b-[1.5px] border-[#171717]">
      <div className="shell-fluid flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="flex flex-col items-start sm:flex-row sm:items-center gap-5 max-w-2xl">
          <div className="w-14 h-14 sm:w-20 sm:h-20 border-[1.5px] border-[#171717] shadow-panel shrink-0 overflow-hidden">
            <ProgressiveImage
              src={compassEmblem}
              alt="Vintage compass emblem illustration"
              width={80}
              height={80}
              aspect="aspect-square"
            />
          </div>
          <div className="space-y-2">
            <h2
              className="font-serif font-semibold text-white leading-[1.04] tracking-[-0.025em]"
              style={{ fontSize: 'clamp(2.1rem, 3.8vw, 3.5rem)' }}
            >
              The next chapter <span className="italic">belongs to you.</span>
            </h2>
            <p className="text-base text-white leading-relaxed">
              Understand your options and take an informed step towards your future.
            </p>
          </div>
        </div>

        <Link
          to="/assessment"
          className="group inline-flex items-center justify-center gap-2.5 px-7 py-4 bg-[#F4C430] hover:bg-[#e5b522] text-[#171717] border-[1.5px] border-[#171717] rounded-[2px] text-base font-bold shadow-panel transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 min-h-[52px] shrink-0"
        >
          <span>Start Your Assessment</span>
          <ArrowRight className="w-4 h-4 stroke-[2.5] transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </section>
  );
}
