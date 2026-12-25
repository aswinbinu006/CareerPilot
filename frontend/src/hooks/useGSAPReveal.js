import { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Mount/dependency reveal. Keeps content readable by default and only animates
 * transform gently after paint so elements are never stranded invisible.
 */
export function useGSAPReveal(deps = []) {
  const elementRef = useRef(null);

  useEffect(() => {
    const el = elementRef.current;
    if (prefersReducedMotion() || !el) return;

    const ctx = gsap.context(() => {
      gsap.from(el, {
        y: 14,
        duration: 0.45,
        ease: 'power3.out',
        clearProps: 'transform',
      });
    }, el);

    return () => ctx.revert();
  }, deps);

  return elementRef;
}

/**
 * Safe viewport-triggered stagger reveal.
 * Critical guarantee: targets ALWAYS remain at opacity: 1 in base layout so
 * fast scrolling, tall pages, headless screenshots, or mobile Safari never leave
 * sections trapped blank at opacity: 0.
 */
export function useScrollStagger(
  selector = '[data-reveal]',
  { y = 16, stagger = 0.06, duration = 0.45 } = {}
) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (prefersReducedMotion() || !container) return;

    const targets = container.querySelectorAll(selector);
    if (!targets.length) return;

    let played = false;
    const play = () => {
      if (played) return;
      played = true;
      gsap.from(targets, {
        y,
        duration,
        stagger,
        ease: 'power3.out',
        clearProps: 'transform',
      });
    };

    const rect = container.getBoundingClientRect();
    if (rect.top < window.innerHeight * 1.05) {
      play();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          play();
          observer.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: '0px 0px -40px 0px' }
    );
    observer.observe(container);

    return () => observer.disconnect();
  }, [selector, y, stagger, duration]);

  return containerRef;
}

/**
 * Measures the active tab inside a tablist container so a sliding indicator
 * glides smoothly across segmented controls.
 */
export function useSlidingIndicator(activeKey) {
  const containerRef = useRef(null);
  const itemsRef = useRef({});
  const [style, setStyle] = useState({ opacity: 0, left: 0, width: 0 });

  const register = useCallback(
    (key) => (el) => {
      if (el) itemsRef.current[key] = el;
    },
    []
  );

  const measure = useCallback(() => {
    const activeEl = itemsRef.current[activeKey];
    const containerEl = containerRef.current;
    if (!activeEl || !containerEl) return;
    setStyle({
      opacity: 1,
      left: activeEl.offsetLeft,
      width: activeEl.offsetWidth,
    });
  }, [activeKey]);

  useEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure]);

  return { containerRef, register, indicatorStyle: style };
}
