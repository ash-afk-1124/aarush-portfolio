'use client';

import type Lenis from 'lenis';
import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { isNotchedWheel } from '@/lib/wheel';

const scrollKeys = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ', 'Tab']);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** The element a plain click on a same-page link points to, if there is one. */
function sectionFor(event: MouseEvent): { hash: string; element: HTMLElement } | null {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href*="#"]');
  if (!link || link.origin !== location.origin || link.pathname !== location.pathname) return null;
  const element = document.getElementById(link.hash.slice(1));
  // The skip link keeps its native behaviour.
  return element && element.id !== 'main' ? { hash: link.hash, element } : null;
}

/**
 * Eases mouse wheels and section links. Trackpads, touch and the keyboard stay native,
 * and any of them takes over at once from a movement in progress. The animation loop
 * runs only while something is moving.
 */
export function SmoothScroll() {
  const instance = useRef<Lenis | null>(null);
  const pathname = usePathname();
  const leftAt = useRef(new Map<string, number>());
  const returningTo = useRef<number | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    let cleanUp = () => {};

    void import('lenis').then(({ default: LenisClass }) => {
      if (cancelled) return;
      let lastNotch = -Infinity;

      const release = () => {
        if (lenis.isScrolling === 'smooth') lenis.reset();
      };

      const lenis: Lenis = new LenisClass({
        autoRaf: true,
        lerp: 0.14,
        allowNestedScroll: true,
        stopInertiaOnNavigate: true,
        virtualScroll: ({ event }) => {
          if (!(event instanceof WheelEvent)) {
            release();
            return false;
          }
          if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return false;
          // An accelerated wheel can produce the odd round number, so a notch settles the next few events.
          const notched = isNotchedWheel(event);
          if (notched) lastNotch = event.timeStamp;
          if (notched || event.timeStamp - lastNotch < 250) return true;
          release();
          return false;
        },
      });
      instance.current = lenis;

      // An exponential ease never quite arrives. Finish once the rest is too small to see.
      lenis.on('scroll', ({ targetScroll, animatedScroll, isScrolling }) => {
        const rest = Math.abs(targetScroll - animatedScroll);
        if (isScrolling === 'smooth' && rest > 0 && rest < 0.5) lenis.scrollTo(targetScroll, { immediate: true });
      });

      const onClick = (event: MouseEvent) => {
        const section = sectionFor(event);
        if (!section) return;
        // Runs before the router's own handler, which leaves prevented clicks alone.
        event.preventDefault();
        if (location.hash !== section.hash) history.pushState(null, '', section.hash);
        const distance = Math.abs(section.element.getBoundingClientRect().top);
        lenis.scrollTo(section.element, {
          duration: Math.min(1.1, 0.55 + distance / 9000),
          easing: easeInOut,
          onComplete: () => {
            // Continue the Tab order from the section, as a native anchor would.
            section.element.setAttribute('tabindex', '-1');
            section.element.focus({ preventScroll: true });
          },
        });
      };
      const onKeyDown = (event: KeyboardEvent) => {
        if (scrollKeys.has(event.key)) release();
      };

      document.addEventListener('click', onClick, { capture: true });
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('popstate', release);
      cleanUp = () => {
        document.removeEventListener('click', onClick, { capture: true });
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('popstate', release);
        lenis.destroy();
        instance.current = null;
      };
    });

    return () => {
      cancelled = true;
      cleanUp();
    };
  }, []);

  // Browsers restore the position on Back, but can clamp it to the shorter page being left
  // when the device is busy. Remembering it here makes the return exact either way.
  useEffect(() => {
    const positions = leftAt.current;
    const onLeave = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href]');
      if (link && link.origin === location.origin && link.pathname !== location.pathname)
        positions.set(location.pathname, window.scrollY);
    };
    const onPopState = () => {
      returningTo.current = positions.get(location.pathname);
    };
    document.addEventListener('click', onLeave, { capture: true });
    window.addEventListener('popstate', onPopState);
    return () => {
      document.removeEventListener('click', onLeave, { capture: true });
      window.removeEventListener('popstate', onPopState);
    };
  }, []);

  // A new page has a new height, and must not inherit the last one's momentum. This is a layout
  // effect because React holds ordinary effects until the page morph ends, and by then they
  // would cancel a scroll the visitor has already begun.
  useLayoutEffect(() => {
    const position = returningTo.current;
    returningTo.current = undefined;
    if (position !== undefined && Math.abs(window.scrollY - position) > 1)
      window.scrollTo({ top: position, behavior: 'instant' });
    instance.current?.reset();
    instance.current?.resize();
  }, [pathname]);

  return null;
}
