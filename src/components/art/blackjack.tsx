'use client';

import { useState, type CSSProperties } from 'react';

type Suit = 'spade' | 'heart' | 'diamond' | 'club';
type Lane = 'a' | 'b' | 'c';
type Spot = { x: Lane; y: number; i: number; r?: number; up?: boolean };
type Card = { id: string; rank: string; suit: Suit; /** One position per step; null while still in the shoe. */ spots: readonly (Spot | null)[] };

const suits: Record<Suit, string> = {
  spade: 'M10 1C7 6 1.5 8.5 1.5 13a4 4 0 0 0 7.2 2.4C8.600 17 8 18.300 6.500 19h7c-1.500-.7-2.100-2-2.200-3.600A4 4 0 0 0 18.500 13C18.500 8.500 13 6 10 1Z',
  heart: 'M10 18.500C4 13.500 1.500 10.500 1.500 6.800A4.300 4.300 0 0 1 10 5a4.300 4.300 0 0 1 8.500 1.800c0 3.700-2.500 6.700-8.500 11.700Z',
  diamond: 'M10 1l7 9-7 9-7-9Z',
  club: 'M10 1a4.200 4.200 0 0 0-3.500 6.500A4.200 4.200 0 1 0 8.700 14.600C8.600 16.500 8 18.300 6.500 19h7c-1.500-.7-2.100-2.500-2.200-4.400a4.200 4.200 0 1 0 2.200-7.100A4.200 4.200 0 0 0 10 1Z',
};

// Lanes are set per screen shape in globals.css. A pair starts in the centre, then splits.
const DEALER = 5;
const PLAYER = 52;
const A = 'a';
const B = 'b';
const C = 'c';

const at = (x: Lane, y: number, i: number, extra: Partial<Spot> = {}): Spot => ({ x, y, i, ...extra });
const from = (step: number, spot: Spot) => Array.from({ length: 5 }, (_, s) => (s >= step ? spot : null));

const cards: readonly Card[] = [
  { id: 'p1', rank: '8', suit: 'spade', spots: [at(C, PLAYER, 0), ...Array.from({ length: 4 }, () => at(A, PLAYER, 0))] },
  { id: 'd1', rank: '6', suit: 'heart', spots: from(0, at(C, DEALER, 0)) },
  { id: 'p2', rank: '8', suit: 'diamond', spots: [at(C, PLAYER, 1), ...Array.from({ length: 4 }, () => at(B, PLAYER, 0))] },
  { id: 'd2', rank: '10', suit: 'club', spots: [0, 1, 2, 3, 4].map((s) => at(C, DEALER, 1, { up: s === 4 })) },
  { id: 'a2', rank: '3', suit: 'club', spots: from(2, at(A, PLAYER, 1)) },
  { id: 'b2', rank: '10', suit: 'heart', spots: from(2, at(B, PLAYER, 1)) },
  { id: 'a3', rank: '9', suit: 'spade', spots: from(3, at(A, PLAYER, 2, { r: 4 })) },
  { id: 'd3', rank: '3', suit: 'diamond', spots: from(4, at(C, DEALER, 2)) },
];

type Tag = { total: string; stake?: string; result?: string };
const totals: readonly { dealer: Tag; a: Tag; b?: Tag }[] = [
  { dealer: { total: '6' }, a: { total: '16', stake: '1 stake' } },
  { dealer: { total: '6' }, a: { total: '8', stake: '1 stake' }, b: { total: '8', stake: '1 stake' } },
  { dealer: { total: '6' }, a: { total: '11', stake: '1 stake' }, b: { total: '18', stake: '1 stake' } },
  { dealer: { total: '6' }, a: { total: '20', stake: '2 stakes' }, b: { total: '18', stake: '1 stake' } },
  {
    dealer: { total: '19' },
    a: { total: '20', stake: '2 stakes', result: 'Wins' },
    b: { total: '18', stake: '1 stake', result: 'Loses' },
  },
];

function Label({ x, y, tag, name }: { x: Lane; y: number; tag?: Tag; name: string }) {
  return (
    <div
      className="bj-tag flex items-baseline gap-[0.5em] text-[clamp(0.8125rem,1.6cqi,1.25rem)] whitespace-nowrap"
      style={{ '--x': `var(--lane-${x})`, '--y': y, opacity: tag ? 1 : 0 } as CSSProperties}
    >
      <span className="display text-[1.9em] tabular-nums">{tag?.total}</span>
      <span className="text-muted">{tag?.stake ?? name}</span>
      {tag?.result && (
        <span className={tag.result === 'Wins' ? 'bg-accent px-[0.4em] font-semibold text-on-accent' : 'font-semibold'}>
          {tag.result}
        </span>
      )}
    </div>
  );
}

export function BlackjackHand({ steps }: { steps: readonly { name: string; body: string }[] }) {
  const [step, setStep] = useState(0);
  const current = steps[step];
  const total = totals[step];
  if (!current || !total) return null;
  const last = step === steps.length - 1;

  return (
    <div className="border border-rule bg-surface">
      <div className="bj-stage" role="img" aria-label={`Illustrative blackjack hand. ${current.name}: ${current.body}`}>
        {cards.map((card, order) => {
          const spot = card.spots[step];
          const place = spot ?? { x: C, y: 0, i: 0 };
          const newThisStep = step > 0 && spot && !card.spots[step - 1];
          return (
            <div
              key={card.id}
              className="bj-card"
              data-dealt={Boolean(spot)}
              data-up={spot?.up ?? true}
              style={
                {
                  '--x': `var(--lane-${place.x})`,
                  '--y': place.y,
                  '--i': place.i,
                  '--r': `${place.r ?? 0}deg`,
                  '--wait': newThisStep ? `${(order % 2) * 110 + (card.id === 'd3' ? 260 : 0)}ms` : '0ms',
                } as CSSProperties
              }
            >
              <div className="bj-flip">
                <div className="bj-face display" data-tone={card.suit === 'heart' || card.suit === 'diamond' ? 'blue' : 'ink'}>
                  {card.rank}
                  <svg viewBox="0 0 20 20" fill="currentColor"><path d={suits[card.suit]} /></svg>
                  <svg viewBox="0 0 20 20" fill="currentColor"><path d={suits[card.suit]} /></svg>
                </div>
                <div className="bj-back" />
              </div>
            </div>
          );
        })}
        <Label x={C} y={DEALER} tag={total.dealer} name="Dealer" />
        <Label x={step === 0 ? C : A} y={PLAYER} tag={total.a} name="Hand one" />
        <Label x={B} y={PLAYER} tag={total.b} name="Hand two" />
      </div>

      <div className="js-only grid gap-4 border-t border-rule p-4 sm:p-5 lg:grid-cols-[auto_1fr_auto] lg:items-center lg:gap-8">
        <div role="group" aria-label="Steps in the hand" className="flex flex-wrap gap-x-1">
          {steps.map((item, index) => (
            <button
              key={item.name}
              type="button"
              aria-pressed={index === step}
              onClick={() => setStep(index)}
              className="min-h-11 min-w-11 border-b-2 border-transparent px-2 text-muted transition-colors duration-150 hover:text-text aria-pressed:border-accent aria-pressed:text-text sm:px-3"
            >
              {item.name}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="min-h-[3lh] sm:min-h-[2lh] lg:min-h-0">
          {current.body}
        </p>
        <button type="button" onClick={() => setStep(last ? 0 : step + 1)} className="button whitespace-nowrap">
          {last ? 'Deal again' : 'Next move'}
        </button>
      </div>
    </div>
  );
}
