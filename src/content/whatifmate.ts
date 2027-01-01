import clock from '@/assets/whatifmate/clock.webp';
import eclipse from '@/assets/whatifmate/eclipse.webp';
import eye from '@/assets/whatifmate/eye.webp';
import horse from '@/assets/whatifmate/horse.webp';
import moon from '@/assets/whatifmate/moon.webp';
import pints from '@/assets/whatifmate/pints.webp';
import room from '@/assets/whatifmate/room.webp';
import tonight from '@/assets/whatifmate/tonight.webp';

// Every figure here was checked against the project's own records on 1 January 2027.

export const accounts = [
  { label: 'YouTube', href: 'https://www.youtube.com/@WhatIfMate00' },
  { label: 'Instagram', href: 'https://www.instagram.com/whatifmate0/' },
] as const;

/** Frames from published videos only. The outer two are hidden on narrow screens. */
export const frames = [clock, eclipse, horse, eye, moon] as const;

export const videos = [
  {
    id: 'AfgijPsb29g',
    question: 'What happens if you don’t sleep for a whole week?',
    poster: room,
    preview: '/whatifmate/no-sleep.mp4',
    length: '1:07',
    duration: 'PT1M7S',
    published: '2027-01-01T01:03:29Z',
  },
  {
    id: 'mbfZKzUY-vI',
    question: 'What happens if you drink a thousand pints at once?',
    poster: pints,
    preview: '/whatifmate/thousand-pints.mp4',
    length: '1:18',
    duration: 'PT1M18S',
    published: '2027-01-01T00:56:33Z',
  },
  {
    id: '6LkQHpm6EhE',
    question: 'What happens if the Moon disappeared?',
    poster: tonight,
    preview: '/whatifmate/no-moon.mp4',
    length: '1:16',
    duration: 'PT1M16S',
    published: '2027-01-01T00:57:31Z',
  },
] as const;

export type StageMode = 'AI-assisted' | 'Automated' | 'By hand';

/** `body` explains the stage. The matching artefact is drawn in components/whatifmate/pipeline.tsx. */
export const stages: readonly { name: string; mode: StageMode; body: string }[] = [
  { name: 'Topic', mode: 'AI-assisted', body: 'Questions are scored and kept in one list, across 18 categories I approved. Near-duplicates are caught before any work starts.' },
  { name: 'Research', mode: 'AI-assisted', body: 'Claims go into a fact sheet with their sources. If a line in the script has no fact behind it, the video will not render.' },
  { name: 'Script', mode: 'AI-assisted', body: 'Claude Code drafts to my rules on tone and structure. At least five openings are written, scored and compared.' },
  { name: 'Narration', mode: 'Automated', body: 'A speech model on the laptop records several takes of each paragraph. Speech recognition helps choose one, and gives the time of every word.' },
  { name: 'Scene', mode: 'AI-assisted', body: 'Each shot names a 3D scene, a camera move and the spoken word it starts on. If the script changes, the timing follows.' },
  { name: 'Render', mode: 'Automated', body: 'The scene’s shaders run on the Mac’s GPU. Frames are drawn larger than needed, then reduced for clean edges.' },
  { name: 'Composition', mode: 'Automated', body: 'Captions, labels, transitions, music and effects join the picture, and FFmpeg encodes the result.' },
  { name: 'Checks', mode: 'Automated', body: 'The finished file is measured, and its soundtrack is transcribed again to confirm that the words can be understood.' },
  { name: 'Export', mode: 'Automated', body: 'A video that passes is saved with its title, description and sources, ready for each platform.' },
  { name: 'Publish', mode: 'By hand', body: 'I watch the video and upload it myself. Nothing is posted automatically.' },
];

/** Recorded in the project's renderer comparison, 1 January 2027. Times are medians, in milliseconds. */
export const benchmarks = [
  {
    shot: 'Planet',
    note: 'A ringed planet, six seconds long. The original engine drew 180 frames at 30 fps. The others drew 360 at 60 fps.',
    rows: [
      { name: 'Original GPU engine', ms: 6.3 },
      { name: 'Enhanced GPU engine', ms: 9.5 },
      { name: 'Blender scene, drawn by the GPU engine', ms: 53.3 },
      { name: 'Blender', ms: 691 },
    ],
  },
  {
    shot: 'Anatomy',
    note: 'A see-through figure, six seconds long. Heavier scenes cost more. Blender was not measured on this shot.',
    rows: [
      { name: 'Original GPU engine', ms: 50.8 },
      { name: 'Enhanced GPU engine', ms: 122 },
    ],
  },
] as const;

export const benchmarkConditions = [
  ['Machine', 'MacBook Air, Apple M3, 8 GB memory'],
  ['Picture', '1080 × 1920'],
  ['Blender', 'Version 5.2, EEVEE, 24 samples'],
  ['Status', 'Measured once per renderer. Preliminary, with nothing projected.'],
] as const;

export const renderer = {
  intro: [
    'The original engine was quick, but its lighting and geometry were simple. I tested Blender as a replacement because it promised richer materials and a more cinematic picture.',
    'A 75-second video at 60 frames a second is 4,500 pictures. On a laptop with 8 GB of memory, the time each one takes decides how often a shot can be tried again.',
  ],
  findings: [
    { title: 'Blender kept more detail', body: 'On a simple edge-contrast measure, its planet scored 4.4 against 2.2 for the enhanced engine. I am not claiming that the two look the same.' },
    { title: 'The enhanced engine was steadier', body: 'Fine texture can crawl between frames. Averaging several slightly shifted passes calms it. At 60 fps the planet measured 0.26 for flicker, against 0.45 in Blender, where lower is better.' },
    { title: 'I chose to improve what I had', body: 'The channel’s look is stylised, so photorealism was never the requirement. Better light, sharper edges and native 60 fps went into the original engine. Blender stays as an experiment.' },
  ],
  status: 'The enhanced engine is still being tested. The published videos were made with the original engine, at 30 frames a second.',
} as const;
