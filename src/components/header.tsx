import Link from 'next/link';
import { nav, site } from '@/content/site';
import { MobileMenu } from './mobile-menu';
import { ThemeToggle } from './theme-toggle';

export function Header() {
  return (
    <header className="site-header sticky top-0 z-50 border-b border-rule bg-bg">
      <div className="wrap flex h-(--header) items-center justify-between gap-3">
        <Link href="/" className="flex min-h-11 items-center font-semibold whitespace-nowrap hover:text-link">
          {site.name}
        </Link>
        <div className="flex items-center gap-1 md:-mr-3">
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex">
              {nav.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/#${item.id}`}
                    className="flex min-h-11 items-center px-4 decoration-accent decoration-2 underline-offset-8 hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <ThemeToggle />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
