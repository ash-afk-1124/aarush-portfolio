import type { Metadata, Viewport } from 'next';
import { Footer } from '@/components/footer';
import { Header } from '@/components/header';
import { MotionProvider } from '@/components/motion';
import { SmoothScroll } from '@/components/smooth-scroll';
import { site } from '@/content/site';
import { archivo, instrument, jetbrains } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  authors: [{ name: site.name, url: site.url }],
  openGraph: { type: 'website', siteName: site.name, locale: 'en_GB' },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { viewportFit: 'cover', themeColor: '#07090d' };

// Runs before first paint, so a saved light theme never flashes dark.
const themeScript = `try{if(localStorage.getItem('theme')==='light')document.documentElement.dataset.theme='light'}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en-GB"
      className={`${archivo.variable} ${instrument.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <noscript>
          <style>{'.js-only{display:none!important}'}</style>
        </noscript>
      </head>
      <body>
        <a
          href="#main"
          className="fixed left-4 top-2 z-70 -translate-y-20 bg-accent px-4 py-3 font-semibold text-on-accent focus:translate-y-0"
        >
          Skip to content
        </a>
        <MotionProvider>
          <Header />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer />
        </MotionProvider>
        <SmoothScroll />
      </body>
    </html>
  );
}
