import { site } from '@/content/site';

export function Footer() {
  return (
    <footer className="mt-24 border-t border-rule pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <div className="wrap">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-1 py-5">
          <ul className="flex flex-wrap gap-x-6">
            <li>
              <a className="flex min-h-11 items-center hover:text-link" href={`mailto:${site.email}`}>Email</a>
            </li>
            <li>
              <a className="flex min-h-11 items-center hover:text-link" href={site.linkedin.url}>LinkedIn</a>
            </li>
            <li>
              <a className="flex min-h-11 items-center hover:text-link" href={site.github.url}>GitHub</a>
            </li>
          </ul>
        </div>
        <div className="@container">
          <p className="display text-[15.6cqi] leading-[0.8] whitespace-nowrap uppercase">{site.name}</p>
        </div>
      </div>
    </footer>
  );
}
