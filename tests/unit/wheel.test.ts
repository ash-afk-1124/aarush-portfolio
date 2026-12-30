import { describe, expect, it } from 'vitest';
import { isNotchedWheel } from '@/lib/wheel';

describe('isNotchedWheel', () => {
  it.each([
    ['Windows Chrome', { deltaMode: 0, deltaY: 100, wheelDeltaY: -120 }],
    ['Windows Chrome, scaled', { deltaMode: 0, deltaY: -66.7, wheelDeltaY: 120 }],
    ['Firefox lines', { deltaMode: 1, deltaY: 3, wheelDeltaY: -144 }],
    ['macOS, slow notch', { deltaMode: 0, deltaY: 4.000244140625, wheelDeltaY: -12 }],
    ['macOS, accelerated notch', { deltaMode: 0, deltaY: -16.0009765625, wheelDeltaY: 48 }],
  ])('recognises a wheel: %s', (_, event) => expect(isNotchedWheel(event)).toBe(true));

  it.each([
    ['whole pixels', { deltaMode: 0, deltaY: 7, wheelDeltaY: -21 }],
    ['a swipe that totals 120', { deltaMode: 0, deltaY: 40, wheelDeltaY: -120 }],
    ['half pixels', { deltaMode: 0, deltaY: 2.5, wheelDeltaY: -7 }],
    ['Firefox pixels', { deltaMode: 0, deltaY: 9, wheelDeltaY: -27 }],
    ['no legacy delta', { deltaMode: 0, deltaY: 31 }],
  ])('leaves a trackpad alone: %s', (_, event) => expect(isNotchedWheel(event)).toBe(false));
});
