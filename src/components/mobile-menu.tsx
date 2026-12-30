'use client';

import Link from 'next/link';
import { nav } from '@/content/site';

/** A native popover: Escape, outside taps and focus return work without scripting. */
export function MobileMenu() {
  const close = () => document.getElementById('menu')?.hidePopover();
  return (
    <div className="md:hidden">
      <button type="button" popoverTarget="menu" className="icon-button -mr-2.5" aria-label="Menu">
        <svg width="22" height="22" viewBox="0 0 22 22" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <path d="M2 7.5h18M2 14.5h18" />
        </svg>
      </button>
      <nav id="menu" popover="auto" aria-label="Mobile" className="menu">
        <ul>
          {nav.map((item) => (
            <li key={item.id}>
              <Link
                href={`/#${item.id}`}
                onClick={close}
                className="display flex min-h-12 items-center px-3 text-3xl hover:text-link"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
