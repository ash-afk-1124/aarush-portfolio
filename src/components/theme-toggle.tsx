'use client';

import { useEffect, useSyncExternalStore } from 'react';

type Theme = 'light' | 'dark';

const read = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ['data-theme'] });
  return () => observer.disconnect();
};

// The latest choice. It can be ahead of the page while a sweep is still running.
let wanted: Theme | null = null;
let sweeping = false;

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme;
}

/** Runs one sweep at a time. Toggles made meanwhile collapse into a single follow-up. */
function sweepToWanted() {
  if (sweeping || wanted === null || wanted === read()) return;
  const theme = wanted;
  const root = document.documentElement;
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    apply(theme);
    return;
  }
  sweeping = true;
  root.dataset.sweep = theme === 'light' ? 'right' : 'left';
  const transition = document.startViewTransition(() => apply(theme));
  // Rejected when a navigation or a hidden tab skips the animation; the theme still applies.
  transition.ready.catch(() => {});
  const done = () => {
    sweeping = false;
    delete root.dataset.sweep;
    sweepToWanted();
  };
  transition.finished.then(done, done);
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, read, () => 'dark' as Theme);
  const next: Theme = theme === 'dark' ? 'light' : 'dark';

  useEffect(() => {
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'light' ? '#f4f7fb' : '#07090d');
  }, [theme]);

  const toggle = () => {
    const choice: Theme = (sweeping && wanted ? wanted : read()) === 'dark' ? 'light' : 'dark';
    wanted = choice;
    sweepToWanted();
    try {
      localStorage.setItem('theme', choice);
    } catch {
      // Storage can be blocked; the choice then lasts for this page only.
    }
  };

  return (
    <button type="button" onClick={toggle} className="icon-button js-only" aria-label={`Switch to ${next} theme`}>
      <svg className="theme-icon theme-sun" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <circle cx="10" cy="10" r="3.75" />
        <path d="M10 1v2.5M10 16.5V19M1 10h2.5M16.5 10H19M3.6 3.6l1.8 1.8M14.6 14.6l1.8 1.8M3.6 16.4l1.8-1.8M14.6 5.4l1.8-1.8" />
      </svg>
      <svg className="theme-icon theme-moon" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" aria-hidden="true">
        <path d="M17 12.2A7.5 7.5 0 0 1 7.8 3a7.5 7.5 0 1 0 9.2 9.2Z" />
      </svg>
    </button>
  );
}
