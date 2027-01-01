import type { ReactNode } from 'react';

/** Headings inside a case study. */
export const caseHeading = 'display text-[clamp(2.25rem,4.4vw,4rem)] lg:col-span-4';

export function Section({ id, index, title, children }: { id: string; index: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="pt-20 lg:pt-32">
      <div className="wrap">
        <div className="flex items-start gap-4 border-t border-rule pt-4 pb-8 lg:pb-12">
          <h2 id={`${id}-title`} className="display text-[clamp(3rem,8vw,7rem)] leading-[0.86] uppercase">
            {title}
          </h2>
          <span className="index text-muted" aria-hidden="true">
            {index}
          </span>
        </div>
        {children}
      </div>
    </section>
  );
}
