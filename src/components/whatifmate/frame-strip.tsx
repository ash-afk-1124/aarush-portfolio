import Image from 'next/image';
import { frames } from '@/content/whatifmate';

/** Real frames, edge to edge. Neighbours drift in opposite directions as the page scrolls. */
export function FrameStrip() {
  return (
    <div
      className="wim-strip"
      role="img"
      aria-label="Frames from WhatIfMate videos: an alarm clock, a total eclipse, a small horse in a pint glass, a wide-open eye and the Moon above the Earth."
    >
      {frames.map((frame, i) => (
        <div key={frame.src} className={`drift ${i % 2 ? 'drift-back' : ''}`}>
          <Image src={frame} alt="" sizes="(min-width: 40rem) 20vw, 34vw" />
        </div>
      ))}
    </div>
  );
}
