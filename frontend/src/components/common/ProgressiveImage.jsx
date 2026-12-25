import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ImageOff, RotateCcw } from 'lucide-react';
import { SkeletonImage } from './Skeleton';

/**
 * Reliable, theme-aware ProgressiveImage for Cobalt Manga Editorial.
 * - Eager (`priority=true`) for critical above-the-fold hero art, native lazy below the fold.
 * - Never hides the <img> with opacity-0 so decoded images always paint immediately.
 * - Places skeleton underneath (z-0) and unmounts it once loaded (`complete && naturalWidth > 0`).
 * - Resets cleanly when `src` changes and handles cached images synchronously.
 */
export default function ProgressiveImage({
  src,
  alt,
  width,
  height,
  aspect = 'aspect-[16/9]',
  className = '',
  imgClassName = '',
  priority = false,
  fallback = null,
}) {
  const imgRef = useRef(null);
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState('loading');

  const syncFromRef = useCallback(() => {
    const img = imgRef.current;
    if (!img) return;
    if (img.complete && img.naturalWidth > 0) {
      setStatus('loaded');
    } else if (img.complete && img.naturalWidth === 0) {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setStatus('loaded');
    } else {
      setStatus('loading');
      const raf = requestAnimationFrame(syncFromRef);
      return () => cancelAnimationFrame(raf);
    }
  }, [src, attempt, syncFromRef]);

  return (
    <div className={`relative overflow-hidden bg-[#F5F3ED] ${aspect} ${className}`}>
      {status === 'loading' && (
        <SkeletonImage
          aspect="h-full"
          className="absolute inset-0 z-0 rounded-none pointer-events-none"
        />
      )}

      {status === 'error' ? (
        fallback || (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-secondary text-textMuted text-xs p-4 text-center">
            <ImageOff className="w-5 h-5" />
            <span>Illustration unavailable</span>
            <button
              type="button"
              onClick={() => {
                setStatus('loading');
                setAttempt((a) => a + 1);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 border border-borderStrong bg-surface text-textPrimary font-mono text-xs cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Retry</span>
            </button>
          </div>
        )
      ) : (
        <img
          key={`${src}-${attempt}`}
          ref={imgRef}
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
          className={`relative z-10 w-full h-full object-cover block ${imgClassName}`}
        />
      )}
    </div>
  );
}
