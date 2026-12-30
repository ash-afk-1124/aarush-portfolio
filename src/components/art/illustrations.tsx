import type { CSSProperties, ReactNode } from 'react';

const ink = '#07090d';
const paper = '#f5f8fc';
const blue = '#007bff';

function Frame({ label, bg, children }: { label: string; bg: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 960 640" role="img" aria-label={label} className="art" style={{ '--art-bg': bg } as CSSProperties}>
      {children}
    </svg>
  );
}

const garments = {
  shirt: { w: 100, h: 110, d: 'M35 4 50 15 65 4 88 15 99 53 83 58 78 41V108H22V41L17 58 1 53 12 15Z', detail: 'M50 15V108M35 4 41 25 50 15 59 25 65 4M58 44H71V58H58Z' },
  trousers: { w: 70, h: 130, d: 'M10 2H60L68 128H43L35 42 27 128H2Z', detail: 'M9 13H61M35 13V42M20 14 16 32M50 14 54 32' },
  shoe: { w: 92, h: 40, d: 'M4 5Q15 12 28 5L46 18Q62 26 80 26 90 28 89 37H4Z', detail: 'M4 31H89M36 11 30 18M43 16 37 23' },
  coat: { w: 110, h: 152, d: 'M38 4 55 24 72 4 96 16 109 80 92 84 87 52 91 149H19L23 52 18 84 1 80 14 16Z', detail: 'M55 24V149M38 4 36 34 55 62 74 34 72 4M29 96H45M65 96H81' },
  tee: { w: 100, h: 104, d: 'M34 4Q50 18 66 4L95 19 87 46 75 40V101H25V40L13 46 5 19Z', detail: 'M30 6Q50 26 70 6' },
} as const;

function Garment({ kind, x, y, s, fill, line = ink }: { kind: keyof typeof garments; x: number; y: number; s: number; fill: string; line?: string }) {
  const g = garments[kind];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={g.d} fill={fill} />
      <path d={g.detail} fill="none" stroke={line} strokeWidth={1.6 / Math.sqrt(s)} strokeOpacity="0.55" />
    </g>
  );
}

function SuitedArt() {
  const cells: { kind: keyof typeof garments; fill: string; s: number; line?: string }[] = [
    { kind: 'shirt', fill: blue, s: 1.05 },
    { kind: 'coat', fill: ink, s: 0.8, line: paper },
    { kind: 'trousers', fill: '#1f3a63', s: 0.95, line: paper },
    { kind: 'tee', fill: '#ffffff', s: 1.1 },
    { kind: 'shoe', fill: ink, s: 1.25, line: paper },
    { kind: 'trousers', fill: '#8fa3bd', s: 0.95 },
  ];
  return (
    <Frame bg="#dfe7f2" label="A photographed blue shirt is cut out, joins a catalogue of garments, then becomes part of an outfit.">
      {/* The photograph: a shirt on a creased sheet, with crop corners. */}
      <g className="drift">
        <rect x="48" y="130" width="280" height="380" fill="#a9bcd6" />
        <path d="M48 130H190L48 330ZM328 510H150L328 280Z" fill="#9aafcc" />
        <path d="M48 420 328 190" stroke="#c1cfe3" strokeWidth="10" />
        <g transform="rotate(-9 188 320)">
          <path d={garments.shirt.d} transform="translate(80 208) scale(2.2)" fill={ink} opacity="0.18" />
          <Garment kind="shirt" x={72} y={198} s={2.2} fill={blue} />
        </g>
        <path d="M34 160V116H78M298 116H342V160M342 480V524H298M78 524H34V480" fill="none" stroke={ink} strokeWidth="5" />
      </g>
      {/* The catalogue. */}
      {cells.map((cell, i) => {
        const x = 392 + (i % 2) * 138;
        const y = 70 + Math.floor(i / 2) * 170;
        const g = garments[cell.kind];
        return (
          <g key={i}>
            <rect x={x} y={y} width="126" height="158" fill={i === 0 ? '#ffffff' : '#eef3f9'} stroke={i === 0 ? blue : 'none'} strokeWidth="5" />
            <Garment kind={cell.kind} x={x + 63 - (g.w * cell.s) / 2} y={y + 79 - (g.h * cell.s) / 2} s={cell.s} fill={cell.fill} line={cell.line} />
          </g>
        );
      })}
      {/* The outfit. */}
      <rect x="712" width="248" height="640" fill={ink} />
      <g className="drift drift-back">
      <Garment kind="trousers" x={766} y={266} s={2} fill="#8fa3bd" />
      <Garment kind="shirt" x={734} y={70} s={2.04} fill={blue} />
      <Garment kind="shoe" x={742} y={536} s={0.98} fill={paper} />
      <Garment kind="shoe" x={846} y={536} s={0.98} fill={paper} />
      </g>
    </Frame>
  );
}

function VideoArt() {
  const bars = Array.from({ length: 46 }, (_, i) => {
    const envelope = 0.35 + 0.65 * Math.abs(Math.sin(i * 0.42));
    return Math.round((16 + 74 * envelope * Math.abs(Math.sin(i * 1.7 + 1))) * 10) / 10;
  });
  return (
    <Frame bg="#10141b" label="A narration waveform and a strip of drawn frames run in parallel, then join into one vertical video.">
      <g fill="#78b8ff">
        {bars.map((h, i) => (
          <rect key={i} x={48 + i * 11.5} y={170 - h / 2} width="5.5" height={h} opacity={i < 27 ? 1 : 0.4} />
        ))}
      </g>
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={`translate(${48 + i * 107} 330)`}>
          <rect width="95" height="169" fill={i === 2 ? paper : '#1b2230'} />
          <circle cx="47.5" cy="78" r={9 + i * 7} fill={i === 2 ? ink : '#33415a'} />
          <path d={`M${34 + i * 3} ${120 - i * 8}h12l-${10 + i * 3} ${20 + i * 8}h-12Z`} fill={blue} />
          <rect x="16" y="146" width={63 - i * 6} height="6" fill={i === 2 ? ink : '#55657f'} />
        </g>
      ))}
      <path d="M356 84V556" stroke={blue} strokeWidth="4" />
      <path d="M342 72H370L356 94Z" fill={blue} />
      <path d="M575 170H610V415H575M610 292H640" fill="none" stroke="#55657f" strokeWidth="3" />
      <g className="drift">
      <g transform="translate(652 58)">
        <rect width="260" height="524" fill={blue} />
        <circle cx="130" cy="222" r="92" fill={ink} />
        <path d="M136 120h46L124 324H78Z" fill={paper} />
        <rect x="34" y="410" width="192" height="18" fill={paper} />
        <rect x="34" y="440" width="128" height="18" fill={paper} />
        <rect y="512" width="260" height="12" fill={ink} opacity="0.35" />
        <rect y="512" width="150" height="12" fill={paper} />
      </g>
      </g>
    </Frame>
  );
}

function FinsightArt() {
  const x = 56;
  const w = 848;
  return (
    <Frame bg={blue} label="An £18 food purchase moves a £100 budget from £62 to £80 spent, which triggers a low budget warning.">
      <text className="d drift" x={x - 8} y="330" fontSize="350" fill={ink}>£80</text>
      <text x="536" y="118" fontSize="34" fontWeight="600" fill={ink}>spent on food</text>
      <text x="536" y="162" fontSize="34" fill={ink}>of a £100 budget</text>
      <rect x={x} y="420" width={w} height="92" fill="none" stroke={ink} strokeWidth="5" />
      <rect x={x} y="420" width={w * 0.62} height="92" fill={ink} />
      <rect x={x + w * 0.62} y="420" width={w * 0.18} height="92" fill={paper} />
      <text className="d" x={x + 24} y="484" fontSize="54" fill={paper}>£62</text>
      <text className="d" x={x + w * 0.62 + 22} y="484" fontSize="54" fill={ink}>+£18</text>
      <path d={`M${x + w * 0.8} 392V540`} stroke={ink} strokeWidth="5" />
      <text x={x + w * 0.8} y="580" fontSize="30" fontWeight="600" textAnchor="middle" fill={ink}>£20 left, warn now</text>
    </Frame>
  );
}

function SpotifyArt() {
  const widths = [190, 142, 168, 120, 182, 134, 156];
  const found = [0, 1, 3, 4, 6];
  return (
    <Frame bg="#1b2230" label="A date selects a weekly chart. Songs found on Spotify are joined into a playlist, and those not found are left out.">
      <g className="drift">
      <text className="d" x="44" y="190" fontSize="190" fill={paper}>14</text>
      <text className="d" x="48" y="262" fontSize="72" fill="#78b8ff">AUG</text>
      <text className="d" x="48" y="330" fontSize="72" fill="#78b8ff">1999</text>
      </g>
      {widths.map((width, i) => {
        const y = 66 + i * 78;
        const slot = found.indexOf(i);
        const on = slot >= 0;
        const endY = 150 + slot * 82 + 30;
        return (
          <g key={i}>
            <text className="m" x="296" y={y + 25} fontSize="26" fill="#9ba7b8">{i + 1}</text>
            <rect x="334" y={y} width={width} height="34" fill={on ? paper : 'none'} stroke={on ? 'none' : '#6b7a92'} strokeWidth="3" strokeDasharray="8 7" />
            {on && <path d={`M${334 + width} ${y + 17}C${334 + width + 80} ${y + 17} 570 ${endY} 660 ${endY}`} fill="none" stroke={blue} strokeWidth="4" />}
          </g>
        );
      })}
      {found.map((_, i) => (
        <rect key={i} x="660" y={150 + i * 82} width="244" height="62" fill={i % 2 ? '#0068d9' : blue} />
      ))}
      <path d="M690 80 726 102 690 124Z" fill={paper} />
      <rect x="744" y="95" width="160" height="14" fill={paper} />
    </Frame>
  );
}

export const illustrations = {
  suited: SuitedArt,
  'ai-video-studio': VideoArt,
  finsight: FinsightArt,
  'spotify-playlist-creator': SpotifyArt,
};
