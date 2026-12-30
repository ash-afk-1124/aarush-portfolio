import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <div className="wrap grid gap-6 py-16 lg:py-28">
      <h1 className="display text-[clamp(3.25rem,11vw,9.5rem)] leading-[0.84] uppercase">Page not found</h1>
      <p className="max-w-[48ch] text-lg">There is nothing at this address. My projects and contact details are on the homepage.</p>
      <div>
        <Link href="/" className="button button-primary">Go to the homepage</Link>
      </div>
    </div>
  );
}
