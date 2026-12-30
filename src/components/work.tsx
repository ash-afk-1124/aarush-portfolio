import Link from 'next/link';
import { getProject, type Project, type ProjectSlug } from '@/content/projects';
import { Tilt } from './motion';
import { ProjectArt } from './project-art';

function Meta({ project }: { project: Project }) {
  return (
    <p className="text-muted">
      {project.category}
      <br />
      {project.ownership}
    </p>
  );
}

function CaseLink({ project }: { project: Project }) {
  return (
    <Link href={`/projects/${project.slug}`} className="prose-link inline-flex min-h-11 items-center font-semibold">
      Read the case study<span className="sr-only">: {project.title}</span>
    </Link>
  );
}

const get = (slug: ProjectSlug) => getProject(slug) as Project;

function Entry({ slug, className, art, text }: { slug: ProjectSlug; className?: string; art: string; text: string }) {
  const project = get(slug);
  return (
    <article id={slug} className={`drift-scope grid gap-6 lg:grid-cols-12 lg:gap-x-6 ${className ?? ''}`}>
      {/* The text link below is the accessible one; this is a larger target for pointers. */}
      <Link href={`/projects/${slug}`} tabIndex={-1} aria-hidden="true" className={`block ${art}`}>
        <Tilt>
          <ProjectArt project={project} />
        </Tilt>
      </Link>
      <div className={`flex flex-col gap-3 ${text}`}>
        <h3 className="display text-[clamp(2.25rem,4.4vw,4rem)]">{project.title}</h3>
        <p className="max-w-[34ch] text-lg leading-snug">{project.tagline}</p>
        <Meta project={project} />
        <CaseLink project={project} />
      </div>
    </article>
  );
}

export function Work() {
  const crown = get('the-crown-blackjack');
  return (
    <div className="grid gap-20 lg:gap-32">
      <article id={crown.slug} className="grid gap-6 lg:gap-8">
        <ProjectArt project={crown} />
        <div className="grid gap-4 lg:grid-cols-12 lg:gap-x-6">
          <h3 className="display text-[clamp(2.75rem,7vw,6rem)] lg:col-span-7">{crown.title}</h3>
          <div className="flex flex-col gap-3 lg:col-span-5 lg:pt-2">
            <p className="max-w-[40ch] text-lg leading-snug">{crown.tagline}</p>
            <Meta project={crown} />
            <div className="flex flex-wrap gap-x-6">
              <CaseLink project={crown} />
              {crown.links.map((link) => (
                <a key={link.href} href={link.href} className="prose-link inline-flex min-h-11 items-center">
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </article>

      <Entry slug="suited" art="lg:col-span-9" text="lg:col-span-3 lg:self-end" />
      <Entry slug="ai-video-studio" art="lg:order-2 lg:col-span-7" text="lg:order-1 lg:col-span-5" />
      <div className="grid gap-20 lg:grid-cols-12 lg:gap-x-6">
        <Entry slug="finsight" className="content-start lg:col-span-7" art="lg:col-span-12" text="lg:col-span-12" />
        <Entry
          slug="spotify-playlist-creator"
          className="content-start lg:col-span-5 lg:mt-40"
          art="lg:col-span-12"
          text="lg:col-span-12"
        />
      </div>
    </div>
  );
}
