import React, { useRef, useState } from 'react';

/**
 * Subtle pointer-tracking spotlight surface (inspired by Aceternity UI / React Bits).
 * Strictly restrained emerald wash, zero heavy glow, touch-safe.
 */
export default function SpotlightCard({
  children,
  className = '',
  dark = false,
  ...props
}) {
  const ref = useRef(null);
  const [pos, setPos] = useState({ x: 0, y: 0, active: false });

  const handleMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={() => setPos((p) => ({ ...p, active: false }))}
      className={`relative overflow-hidden ${className}`}
      {...props}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300 hidden md:block"
        style={{
          opacity: pos.active ? 1 : 0,
          background: dark
            ? `radial-gradient(420px circle at ${pos.x}px ${pos.y}px, rgba(52, 211, 153, 0.12), transparent 65%)`
            : `radial-gradient(380px circle at ${pos.x}px ${pos.y}px, rgba(5, 150, 105, 0.08), transparent 65%)`,
        }}
      />
      <div className="relative z-10 h-full flex flex-col justify-between">{children}</div>
    </div>
  );
}
