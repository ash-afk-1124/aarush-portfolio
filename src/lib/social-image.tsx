import 'server-only';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

export const socialSize = { width: 1200, height: 630 };

export async function socialImage(lines: readonly string[], detail: string, fontSize: number) {
  // The image renderer needs a static TTF, so this is one instance of the heading font.
  const archivo = await readFile(join(process.cwd(), 'src/fonts/archivo-og.ttf'));
  return new ImageResponse(
    (
      <div style={{ display: 'flex', width: '100%', height: '100%', padding: '64px 72px', background: '#07090d', color: '#f5f8fc', fontFamily: 'Archivo' }}>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1 }}>
          <div style={{ display: 'flex', flexDirection: 'column', fontSize, lineHeight: 0.84, textTransform: 'uppercase' }}>
            {lines.map((line) => (
              <div key={line}>{line}</div>
            ))}
          </div>
          <div style={{ fontSize: 40, color: '#78b8ff' }}>{detail}</div>
        </div>
        <svg width="200" height="502" viewBox="0 0 200 502">
          <path d="M124 0h76L76 502H0Z" fill="#007bff" />
        </svg>
      </div>
    ),
    { ...socialSize, fonts: [{ name: 'Archivo', data: archivo, weight: 800, style: 'normal' }] },
  );
}
