import { site } from '@/content/site';
import { ContactForm } from './contact-form';

const profiles = [
  { label: 'Connect on LinkedIn', url: site.linkedin.url },
  { label: 'Explore my GitHub', url: site.github.url },
];

export function Contact() {
  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-x-6">
      <div className="@container lg:col-span-6">
        <a
          href={`mailto:${site.email}`}
          className="display inline-block py-2 text-[min(8.6cqi,3.75rem)] whitespace-nowrap text-link decoration-2 underline-offset-[0.15em] hover:underline"
        >
          {site.email}
        </a>
        <ul className="mt-4">
          {profiles.map(({ label, url }) => (
            <li key={url}>
              <a href={url} className="external prose-link inline-flex min-h-11 items-center gap-2">
                {label}
                {/* Drawn, because phones replace the ↗ character with an emoji. */}
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                  <path d="M1.5 10.5 10 2M3.500 2H10v6.500" />
                </svg>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="lg:col-span-6"><ContactForm /></div>
    </div>
  );
}
