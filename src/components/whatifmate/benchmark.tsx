'use client';

import { useState, type CSSProperties } from 'react';
import { benchmarkConditions, benchmarks } from '@/content/whatifmate';

// One scale for both shots, starting at zero, so bars can be compared across them.
const MAX = 700;

export function Benchmark() {
  const [index, setIndex] = useState(0);
  const current = benchmarks[index];
  if (!current) return null;

  return (
    <div className="border border-rule bg-surface p-4 sm:p-5 lg:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h3 className="text-xl font-semibold">Time to draw one frame</h3>
        <div role="group" aria-label="Test shot" className="js-only flex gap-x-1">
          {benchmarks.map((item, i) => (
            <button
              key={item.shot}
              type="button"
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
              className="min-h-11 border-b-2 border-transparent px-3 text-muted transition-colors duration-150 hover:text-text aria-pressed:border-accent aria-pressed:text-text"
            >
              {item.shot}
            </button>
          ))}
        </div>
      </div>
      <div aria-live="polite">
        <dl className="mt-6 grid min-h-[16rem] sm:min-h-[14.5rem] content-start gap-5">
          {current.rows.map((row) => (
            <div key={row.name} className="grid grid-cols-[1fr_auto] items-baseline gap-x-4">
              <dt>{row.name}</dt>
              <dd className="font-semibold whitespace-nowrap tabular-nums">{row.ms} ms</dd>
              <dd className="col-span-2 mt-2 h-2.5 bg-rule" aria-hidden="true">
                <span className="wim-bar" style={{ '--share': row.ms / MAX } as CSSProperties} />
              </dd>
            </div>
          ))}
        </dl>
        <p className="index mt-3 flex justify-between text-muted" aria-hidden="true">
          <span>0</span><span>350 ms</span><span>700 ms</span>
        </p>
        <p className="mt-5 min-h-[3lh] max-w-[62ch] text-muted sm:min-h-[2lh]">{current.note}</p>
      </div>
      <dl className="mt-6 grid gap-x-6 gap-y-3 border-t border-rule pt-5 sm:grid-cols-2">
        {benchmarkConditions.map(([name, value]) => (
          <div key={name}>
            <dt className="text-muted">{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
