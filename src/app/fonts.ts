import localFont from 'next/font/local';

export const archivo = localFont({
  src: '../fonts/archivo-condensed.woff2',
  variable: '--font-archivo',
  weight: '500 900',
  declarations: [{ prop: 'font-stretch', value: '62% 100%' }],
  // A condensed stand-in is declared in globals.css; the automatic one is normal width.
  adjustFontFallback: false,
});

export const instrument = localFont({
  src: '../fonts/instrument-sans.woff2',
  variable: '--font-instrument',
  weight: '400 700',
});

export const jetbrains = localFont({
  src: '../fonts/jetbrains-mono.woff2',
  variable: '--font-jetbrains',
  weight: '400 600',
  preload: false,
});
