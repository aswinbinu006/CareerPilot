import React, { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';

export default function BackToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const distFromBottom =
        document.documentElement.scrollHeight - (window.scrollY + window.innerHeight);
      setVisible(window.scrollY > 420 && distFromBottom > 240);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Scroll to top of document"
      className="fixed bottom-20 right-5 z-30 w-9 h-9 rounded-[2px] bg-surface border-[1.5px] border-borderStrong text-textPrimary hover:bg-secondary shadow-panel-sm flex items-center justify-center transition-colors cursor-pointer no-print"
    >
      <ArrowUp className="w-4 h-4 stroke-[2]" />
    </button>
  );
}
