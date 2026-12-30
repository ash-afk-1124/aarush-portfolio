import type { MetadataRoute } from 'next';
import { site } from '@/content/site';

// Previews are kept out of search by the X-Robots-Tag header in next.config.ts.
// Blocking them here as well would stop crawlers from ever seeing that header.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/' }, sitemap: `${site.url}/sitemap.xml` };
}
