'use client';

import Image from 'next/image';
import { useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import { videos } from '@/content/whatifmate';

type Video = (typeof videos)[number];

function Poster({ video, onPlay }: { video: Video; onPlay: () => void }) {
  const preview = useRef<HTMLVideoElement>(null);

  // A silent six-second clip, fetched only when a mouse rests on the poster.
  const start = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    preview.current?.play().catch(() => {});
  };
  const stop = () => preview.current?.pause();
  const play = (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    onPlay();
  };

  return (
    // A plain link to YouTube until the script loads, then it plays in place.
    <a
      href={`https://www.youtube.com/shorts/${video.id}`}
      aria-label={`Play video: ${video.question} ${video.length}`}
      onClick={play}
      onPointerEnter={start}
      onPointerLeave={stop}
      className="wim-poster"
    >
      <Image src={video.poster} alt="" fill sizes="(min-width: 40rem) 30vw, 72vw" />
      <video ref={preview} src={video.preview} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
      <span className="wim-play" aria-hidden="true">
        <svg width="18" height="20" viewBox="0 0 18 20" fill="currentColor"><path d="M1 0 18 10 1 20Z" /></svg>
        {video.length}
      </span>
    </a>
  );
}

export function Showcase() {
  const [playing, setPlaying] = useState<string | null>(null);
  return (
    <ul className="wim-reel" aria-label="Published videos">
      {videos.map((video) => (
        <li key={video.id}>
          <div className="relative aspect-[9/16] bg-surface">
            {playing === video.id ? (
              // Only one player exists at a time, so starting one video stops another.
              <iframe
                ref={(frame) => frame?.focus({ preventScroll: true })}
                src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&playsinline=1&rel=0`}
                title={video.question}
                allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                className="absolute inset-0 size-full"
              />
            ) : (
              <Poster video={video} onPlay={() => setPlaying(video.id)} />
            )}
          </div>
          <h3 className="mt-3 text-lg leading-snug font-semibold">{video.question}</h3>
        </li>
      ))}
    </ul>
  );
}
