'use client';

import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { useState } from 'react';
import { experienceFilters, filterExperience, type ExperienceFilter } from '@/content/experience';

const ease = [0.2, 0.75, 0.2, 1] as const;

export function Timeline() {
  const [filter, setFilter] = useState<ExperienceFilter>('all');
  const items = filterExperience(filter);

  return (
    <>
      <div role="group" aria-label="Filter experience" className="js-only mb-6 flex flex-wrap gap-x-1 gap-y-1">
        {experienceFilters.map((option) => {
          const active = option.id === filter;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(option.id)}
              className="relative min-h-11 px-4 transition-colors duration-150 aria-pressed:text-on-accent"
            >
              {active && (
                <m.span
                  layoutId="experience-filter"
                  className="absolute inset-0 bg-accent"
                  transition={{ duration: 0.28, ease }}
                />
              )}
              <span className="relative">{option.label}</span>
            </button>
          );
        })}
      </div>
      <p className="sr-only" role="status">
        {filter === 'all' ? '' : `${items.length} ${items.length === 1 ? 'entry' : 'entries'} shown`}
      </p>

      <ol className="relative">
        <AnimatePresence initial={false} mode="popLayout">
          {items.map((item) => (
            <m.li
              key={item.id}
              layout="position"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.26, ease }}
              className="w-full border-t border-rule last:border-b"
            >
              <details className="entry group">
                <summary className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 py-5 lg:grid-cols-12 lg:items-baseline lg:py-6">
                  <span className="col-start-1 text-muted tabular-nums lg:col-span-2">{item.dates}</span>
                  <span className="col-start-1 lg:col-span-9 lg:col-start-3">
                    <h3 className="display text-[clamp(1.75rem,3vw,2.75rem)] group-hover:text-link">{item.organisation}</h3>
                    <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-lg">
                      {item.role}
                      {item.label && (
                        <span className="border border-control px-2 text-base leading-normal">{item.label}</span>
                      )}
                    </span>
                  </span>
                  <span className="col-start-2 row-span-2 row-start-1 grid size-11 place-items-center self-center justify-self-end lg:col-start-12 lg:row-span-1">
                    <svg className="plus" width="22" height="22" viewBox="0 0 22 22" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                      <path d="M11 2v18M2 11h18" />
                    </svg>
                  </span>
                </summary>
                <div className="entry-body grid gap-3 pb-8 lg:grid-cols-12 lg:gap-x-6">
                  <p className="max-w-[36ch] text-lg leading-snug lg:col-span-4 lg:col-start-3">{item.summary}</p>
                  <ul className="grid max-w-[60ch] list-[square] gap-2 pl-5 marker:text-accent lg:col-span-5">
                    {item.details.map((detail) => (
                      <li key={detail}>{detail}</li>
                    ))}
                  </ul>
                </div>
              </details>
            </m.li>
          ))}
        </AnimatePresence>
      </ol>
    </>
  );
}
