'use client';

import { LazyMotion, MotionConfig, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import * as m from 'motion/react-m';
import type { PointerEvent, ReactNode } from 'react';

const loadFeatures = () => import('./motion-features').then((module) => module.default);

export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}

const spring = { stiffness: 220, damping: 24, mass: 0.6 };

/** Pointer position across the element, from -0.5 to 0.5 on each axis. Mouse only. */
function usePointerOffset(rangeX: number, rangeY: number) {
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const handlers = {
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      if (reduced || event.pointerType !== 'mouse') return;
      const box = event.currentTarget.getBoundingClientRect();
      x.set(((event.clientX - box.left) / box.width - 0.5) * rangeX);
      y.set(((event.clientY - box.top) / box.height - 0.5) * rangeY);
    },
    onPointerLeave: () => {
      x.set(0);
      y.set(0);
    },
  };
  return { x: useSpring(x, spring), y: useSpring(y, spring), handlers };
}

export function Tilt({ children }: { children: ReactNode }) {
  const { x, y, handlers } = usePointerOffset(4, -4);
  return (
    <div {...handlers} style={{ perspective: '70rem' }}>
      <m.div style={{ rotateY: x, rotateX: y }}>{children}</m.div>
    </div>
  );
}

export function Magnetic({ children }: { children: ReactNode }) {
  const { x, y, handlers } = usePointerOffset(10, 8);
  return (
    <div {...handlers} className="inline-block">
      <m.div style={{ x, y }}>{children}</m.div>
    </div>
  );
}
