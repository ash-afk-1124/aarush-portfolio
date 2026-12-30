'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * Plays an entry animation the first time the content is reached. The server
 * renders the final state, so nothing depends on this script having run.
 */
export function RevealOnce({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // The observer supplies the position, so mounting never forces a layout.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        const waiting = element.dataset.reveal === 'wait';
        if (!waiting && !entry.isIntersecting && entry.boundingClientRect.top > 0) {
          element.dataset.reveal = 'wait';
          return;
        }
        if (entry.isIntersecting || !waiting) observer.disconnect();
        if (entry.isIntersecting && waiting) element.dataset.reveal = 'run';
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      delete element.dataset.reveal;
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
