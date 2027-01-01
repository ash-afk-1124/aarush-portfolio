import Link from 'next/link';
import type { CSSProperties } from 'react';
import { skills } from '@/content/profile';
import { getProject } from '@/content/projects';
import { RevealOnce } from './reveal-once';

function Meter({ score }: { score: number }) {
  return (
    <div className="meter" aria-hidden="true">
      <span style={{ '--score': score / 10 } as CSSProperties} />
    </div>
  );
}

function Score({ value }: { value: number }) {
  return (
    <span className="tabular-nums">
      {value}
      <span className="text-muted">
        <span className="sr-only"> out of </span>
        <span aria-hidden="true">/</span>10
      </span>
    </span>
  );
}

function Evidence({ slugs }: { slugs?: readonly string[] }) {
  if (!slugs) return null;
  return (
    <p className="mt-2 flex flex-wrap gap-x-4 text-muted">
      {slugs.map((slug) => (
        <Link key={slug} href={`/projects/${slug}`} className="prose-link py-1">
          {getProject(slug)?.title}
        </Link>
      ))}
    </p>
  );
}

export function Skills() {
  return (
    <>
      <p className="mb-10 max-w-[56ch] text-lg text-muted">
        These scores are my own assessment, out of ten. Links lead to a project where I used the skill.
      </p>
      <div className="grid gap-x-6 gap-y-14 md:grid-cols-6 lg:grid-cols-12">
        {skills.map((group) => (
          <RevealOnce
            key={group.name}
            className={group.type === 'items' ? 'md:col-span-3 lg:col-span-4' : 'md:col-span-3'}
          >
            <div className="mb-5 flex items-baseline justify-between gap-4">
              <h3 className="display text-3xl">{group.name}</h3>
              {group.type === 'category' && <Score value={group.score} />}
            </div>
            {group.type === 'category' ? (
              <>
                <Meter score={group.score} />
                <p className="mt-3 text-muted">{group.members.join(', ')}</p>
                <Evidence slugs={group.projects} />
              </>
            ) : (
              <ul className="grid gap-5">
                {group.items.map((item) => (
                  <li key={item.name}>
                    <div className="mb-2 flex items-baseline justify-between gap-4">
                      <span className="font-semibold">{item.name}</span>
                      <Score value={item.score} />
                    </div>
                    <Meter score={item.score} />
                    <Evidence slugs={item.projects} />
                  </li>
                ))}
              </ul>
            )}
          </RevealOnce>
        ))}
      </div>
    </>
  );
}
