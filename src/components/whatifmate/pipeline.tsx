'use client';

import Image from 'next/image';
import { useState, type ReactNode } from 'react';
import room from '@/assets/whatifmate/room.webp';
import { stages } from '@/content/whatifmate';

// The opening line of the published "No sleep for a week", as it was recorded at each stage.
const words = [
  ['By', 0, 0.26], ['day', 0.26, 0.46], ['three,', 0.46, 0.88], ['there’s', 1.26, 1.38],
  ['someone', 1.38, 1.6], ['in', 1.6, 1.82], ['your', 1.82, 1.94], ['room.', 1.94, 2.18],
] as const;
const end = 2.18;

const quote = 'display max-w-[16ch] text-[clamp(2rem,4.6vw,4.25rem)]';

function Rows({ rows }: { rows: readonly (readonly [string, string])[] }) {
  return (
    <dl className="w-full max-w-[34rem]">
      {rows.map(([name, value]) => (
        <div key={name} className="grid grid-cols-[6.5rem_1fr] gap-4 border-t border-rule py-2.5 first:border-t-0 sm:grid-cols-[11rem_1fr]">
          <dt className="text-muted">{name}</dt>
          <dd className="font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

const artefacts: readonly ReactNode[] = [
  <p key="topic" className={quote}>What happens if you don’t sleep for a whole week?</p>,
  <Rows
    key="research"
    rows={[
      ['Fact F3', 'Around day three, some people start to hallucinate'],
      ['Source', 'Waters and others, Frontiers in Psychiatry, 2018'],
      ['Also', 'West and others, 1962'],
    ]}
  />,
  <div key="script">
    <p className={quote}>By day three, there’s someone in your room.</p>
    <p className="mt-4 text-muted">Chosen from six openings, with a score of 93 out of 100.</p>
  </div>,
  <div key="narration" className="w-full max-w-[44rem]">
    <div className="relative h-20" aria-hidden="true">
      {words.map(([word, from, to], i) => (
        <span
          key={word}
          className="absolute h-9 bg-accent"
          style={{ left: `${(from / end) * 100}%`, width: `calc(${((to - from) / end) * 100}% - 2px)`, top: i % 2 ? '2.5rem' : 0 }}
        />
      ))}
    </div>
    <p className="mt-4 text-lg font-semibold">“By day three, there’s someone in your room.”</p>
    <p className="text-muted">Eight words, timed across 2.2 seconds of one take.</p>
  </div>,
  <Rows
    key="scene"
    rows={[
      ['Purpose', 'Find the figure in the corner'],
      ['Framing', 'Wide, dark bedroom'],
      ['Camera', 'Creeping push-in'],
      ['Starts on', 'The first word'],
    ]}
  />,
  // The middle of the frame, where no captions have been added.
  <div key="render" className="relative aspect-[16/9] w-full max-w-[38rem] overflow-hidden">
    <Image src={room} alt="The rendered bedroom at night, with a figure in the corner" sizes="(min-width: 40rem) 38rem, 90vw" className="absolute inset-x-0 -top-[90%] w-full" />
  </div>,
  <div key="composition" className="relative aspect-[9/16] h-[18.5rem] lg:h-[26rem]">
    <Image src={room} alt="The same frame with its caption and the label Day 3, no sleep" fill sizes="15rem" />
  </div>,
  <Rows
    key="checks"
    rows={[
      ['Result', '36 checks, all passed'],
      ['Words understood', '98% of the script'],
      ['Loudness', '−14.1 LUFS'],
      ['Frames', '2,013 of 2,013'],
    ]}
  />,
  <Rows
    key="export"
    rows={[
      ['Title', 'No sleep for a week'],
      ['File', '1080 × 1920, H.264, 1 min 7 s'],
      ['Sources', 'Listed in the description'],
      ['Disclosure', 'States that AI tools were used'],
    ]}
  />,
  <div key="publish">
    <p className={quote}>Uploaded 1 January 2027.</p>
    <p className="mt-4 text-muted">It is the first of the three videos above.</p>
  </div>,
];

export function Pipeline() {
  const [index, setIndex] = useState(0);
  const stage = stages[index];
  if (!stage) return null;
  const last = index === stages.length - 1;

  return (
    <div className="border border-rule bg-surface">
      <div className="grid lg:grid-cols-12">
        <div key={stage.name} className="wim-artefact lg:col-span-8">{artefacts[index]}</div>
        <div aria-live="polite" className="border-t border-rule p-4 sm:p-5 lg:col-span-4 lg:border-t-0 lg:border-l lg:p-8">
          <p className="index text-muted">{String(index + 1).padStart(2, '0')} / {stages.length}</p>
          <h3 className="display mt-3 text-4xl lg:text-5xl">{stage.name}</h3>
          <p className="mt-3 flex items-center gap-2 font-semibold">
            <span className="wim-mode" data-mode={stage.mode} aria-hidden="true" />
            {stage.mode}
          </p>
          <p className="mt-3 min-h-[6lh] max-w-[44ch] text-muted sm:min-h-[4lh] lg:min-h-[7lh]">{stage.body}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-rule p-4 sm:p-5">
        <div role="group" aria-label="Production stages" className="flex flex-wrap gap-x-1">
          {stages.map((item, i) => (
            <button
              key={item.name}
              type="button"
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
              className="min-h-11 min-w-11 border-b-2 border-transparent px-2 text-muted transition-colors duration-150 hover:text-text aria-pressed:border-accent aria-pressed:text-text"
            >
              {item.name}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setIndex(last ? 0 : index + 1)} className="button whitespace-nowrap">
          {last ? 'Start again' : 'Next stage'}
        </button>
      </div>
    </div>
  );
}
