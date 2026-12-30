import type { Metadata } from 'next';
import { Contact } from '@/components/contact';
import { Magnetic } from '@/components/motion';
import { Section } from '@/components/section';
import { Skills } from '@/components/skills';
import { Timeline } from '@/components/timeline';
import { Work } from '@/components/work';
import { certifications, education } from '@/content/profile';
import { about, assets, site } from '@/content/site';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
  openGraph: { type: 'website', siteName: site.name, locale: 'en_GB', url: '/' },
};

const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: site.name,
  url: site.url,
  email: `mailto:${site.email}`,
  description: site.description,
  affiliation: { '@type': 'CollegeOrUniversity', name: 'University of Manchester' },
  sameAs: [site.linkedin.url, site.github.url],
};

function Hero() {
  return (
    <section className="wrap" aria-label="Introduction">
      <div className="hero">
        <div className="hero-inner">
          <h1 className="hero-name display uppercase" aria-label={site.name}>
            <span className="hero-line" aria-hidden="true"><span>Aarush</span></span>
            <span className="hero-line" aria-hidden="true"><span>Sharma</span></span>
            <span className="hero-slash slash" aria-hidden="true" />
          </h1>
          <div className="grid gap-6 md:grid-cols-12 md:items-end">
            <p className="text-lg font-semibold md:col-span-4">{site.study}</p>
            <p className="text-lg leading-snug text-muted md:col-span-4">
              {site.disciplines.map((item, i) => (
                <span key={item} className="block">
                  {item}
                  {i < site.disciplines.length - 1 && <span className="text-accent" aria-hidden="true"> /</span>}
                </span>
              ))}
            </p>
            <div className="flex flex-wrap gap-3 md:col-span-4 md:justify-end">
              <Magnetic>
                <a href="#work" className="button button-primary">Explore my work</a>
              </Magnetic>
              {assets.hasCv ? (
                <a href={site.cvPath} download className="button">Download CV</a>
              ) : (
                <a href="#contact" className="button">Get in touch</a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function About() {
  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-x-6">
      <p className="text-[clamp(1.5rem,3.1vw,2.75rem)] leading-[1.22] font-medium tracking-[-0.015em] lg:col-span-9">
        {about[0]}
      </p>
      <p className="max-w-[58ch] text-lg text-muted lg:col-span-6 lg:col-start-7">{about[1]}</p>
    </div>
  );
}

function Education() {
  return (
    <div className="grid gap-14 lg:grid-cols-12 lg:gap-x-6">
      <ul className="grid content-start gap-10 lg:col-span-7">
        {education.map((item) => (
          <li key={item.institution}>
            <h3 className="display text-[clamp(1.75rem,3vw,2.75rem)]">{item.institution}</h3>
            <p className="mt-1 text-lg">
              {item.award}, <span className="tabular-nums">{item.dates}</span>
            </p>
            <p className="mt-2 max-w-[60ch] text-muted">{item.note}</p>
          </li>
        ))}
      </ul>
      <div className="lg:col-span-4 lg:col-start-9">
        <h3 className="display text-3xl">Certifications</h3>
        <ul className="mt-4">
          {certifications.map((item) => (
            <li key={item.name} className="border-t border-rule py-3">
              {item.name}
              {item.issuer && <span className="block text-muted">{item.issuer}</span>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, '\\u003c') }}
      />
      <Hero />
      <Section id="work" index="01" title="Selected work"><Work /></Section>
      <Section id="about" index="02" title="About"><About /></Section>
      <Section id="experience" index="03" title="Experience"><Timeline /></Section>
      <Section id="expertise" index="04" title="Technical expertise"><Skills /></Section>
      <Section id="education" index="05" title="Education"><Education /></Section>
      <Section id="contact" index="06" title="Contact"><Contact /></Section>
    </>
  );
}
