import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProjectArt } from '@/components/project-art';
import { caseHeading as heading } from '@/components/section';
import { WhatIfMateEngineering, WhatIfMateIntro, whatifmateData } from '@/components/whatifmate/sections';
import { getNextProject, getProject, projects } from '@/content/projects';

export const dynamicParams = false;

export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<'/projects/[slug]'>): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.tagline,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: { type: 'article', title: project.title, description: project.tagline, url: `/projects/${project.slug}` },
  };
}

export default async function ProjectPage({ params }: PageProps<'/projects/[slug]'>) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  const next = getNextProject(project.slug);
  const isWhatIfMate = project.slug === 'whatifmate';

  return (
    <article className="wrap pt-6 lg:pt-10">
      {isWhatIfMate && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(whatifmateData(project)).replace(/</g, '\\u003c') }} />
      )}
      <Link href={`/#${project.slug}`} className="prose-link inline-flex min-h-11 items-center">
        Back to all work
      </Link>

      <header className="grid gap-6 pt-6 pb-10 lg:grid-cols-12 lg:items-end lg:gap-x-6 lg:pb-14">
        <h1 className="display text-[clamp(3.25rem,11vw,9.5rem)] leading-[0.84] uppercase lg:col-span-8">{project.title}</h1>
        <div className="lg:col-span-4">
          <p className="text-xl leading-snug">{project.tagline}</p>
          <p className="mt-3 text-muted">
            {project.category}. {project.ownership}.
          </p>
        </div>
      </header>

      <figure>
        <ProjectArt project={project} />
        <figcaption className="mt-3 text-muted">{project.illustration}</figcaption>
      </figure>

      <div className="mt-16 grid gap-16 lg:mt-24 lg:gap-24">
        <section className="grid gap-6 lg:grid-cols-12 lg:gap-x-6">
          <div className="lg:col-span-8">
            <p className="max-w-[46ch] text-[clamp(1.375rem,2.2vw,1.875rem)] leading-[1.32] font-medium">{project.summary}</p>
            {project.note && <p className="mt-6 max-w-[62ch] border-t border-rule pt-4 text-muted">{project.note}</p>}
          </div>
          {(project.stack.length > 0 || project.links.length > 0) && (
            <div className="lg:col-span-3 lg:col-start-10">
              {project.stack.length > 0 && (
                <>
                  <h2 className="font-semibold">Built with</h2>
                  <ul className="mt-2 text-muted">
                    {project.stack.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </>
              )}
              {project.experimental && (
                <>
                  <h2 className="mt-5 font-semibold">Tested, not in main use</h2>
                  <p className="mt-2 text-muted">{project.experimental.join(', ')}</p>
                </>
              )}
              {project.links.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-3">
                  {project.links.map((link, i) => (
                    <a key={link.href} href={link.href} className={`button ${i ? '' : 'button-primary'}`}>
                      {link.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {isWhatIfMate && <WhatIfMateIntro />}

        <section className="grid gap-5 lg:grid-cols-12 lg:gap-x-6">
          <h2 className={heading}>The problem</h2>
          <p className="max-w-[62ch] text-lg lg:col-span-7 lg:col-start-6">{project.problem}</p>
        </section>

        <section className="grid gap-5 lg:grid-cols-12 lg:gap-x-6">
          <h2 className={heading}>What I did</h2>
          <ul className="grid max-w-[62ch] list-[square] gap-3 pl-5 text-lg marker:text-accent lg:col-span-7 lg:col-start-6">
            {project.contribution.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        {isWhatIfMate ? (
          <WhatIfMateEngineering />
        ) : (
          <section>
            <h2 className={heading}>{project.flow.title}</h2>
            <ol className="mt-8 grid grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] gap-x-6 gap-y-8">
              {project.flow.steps.map((step, i) => (
                <li key={step.name} className="border-t-2 border-accent pt-3">
                  <span className="index text-muted" aria-hidden="true">{i + 1}</span>
                  <h3 className="text-xl font-semibold">{step.name}</h3>
                  <p className="mt-1 max-w-[42ch] text-muted">{step.body}</p>
                </li>
              ))}
            </ol>
          </section>
        )}

        <section className="grid gap-8 lg:grid-cols-12 lg:gap-x-6">
          <h2 className={heading}>Decisions</h2>
          <dl className="lg:col-span-7 lg:col-start-6">
            {project.decisions.map((item) => (
              <div key={item.title} className="border-t border-rule py-6">
                <dt className="text-xl font-semibold">{item.title}</dt>
                <dd className="mt-2 max-w-[62ch] text-lg text-muted">{item.body}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <nav aria-label="Next project" className="mt-16 border-t border-rule pt-6 lg:mt-24">
        <Link href={`/projects/${next.slug}`} className="group block py-2">
          <span className="text-muted">Next project</span>
          <span className="display mt-2 block text-[clamp(2.75rem,9vw,8rem)] leading-[0.86] uppercase group-hover:text-link">
            {next.title}
          </span>
        </Link>
      </nav>
    </article>
  );
}
