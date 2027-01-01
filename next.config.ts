import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { NextConfig } from 'next';

const isDev = process.env.NODE_ENV === 'development';
const isStaging = Boolean(process.env.VERCEL_ENV) && process.env.VERCEL_ENV !== 'production';

// Resolved at build time. Files in public/ are not on disk when a page is
// regenerated inside a serverless function, so a runtime check would misreport.
const hasAsset = (name: string) => String(existsSync(join(process.cwd(), 'public', name)));

const csp = [
  "default-src 'self'",
  // Static pages carry Next's inline bootstrap, so a nonce is not available.
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${isDev ? ' ws:' : ''}`,
  // Loaded only after a visitor presses play on a project video.
  'frame-src https://www.youtube-nocookie.com',
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const nextConfig: NextConfig = {
  poweredByHeader: false,
  env: {
    HAS_CV: hasAsset('aarush-sharma-cv.pdf'),
  },
  async redirects() {
    return [{ source: '/projects/ai-video-studio', destination: '/projects/whatifmate', permanent: true }];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: csp },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          ...(isStaging ? [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] : []),
        ],
      },
    ];
  },
};

export default nextConfig;
