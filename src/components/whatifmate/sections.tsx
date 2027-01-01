import { caseHeading } from '@/components/section';
import { RevealOnce } from '@/components/reveal-once';
import type { Project } from '@/content/projects';
import { site } from '@/content/site';
import { accounts, renderer, stages, videos } from '@/content/whatifmate';
import { Benchmark } from './benchmark';
import { Pipeline } from './pipeline';
import { Showcase } from './showcase';

export function WhatIfMateIntro() {
  return (
    <section aria-labelledby="watch" className="grid gap-8 lg:grid-cols-12 lg:gap-x-6">
      <div className="lg:col-span-4">
        <h2 id="watch" className={caseHeading}>Watch three</h2>
        <p className="mt-4 max-w-[40ch] text-muted">
          These are public on the channel. They contain some strong language. YouTube loads only when you press play.
        </p>
        <div className="mt-2 flex flex-wrap gap-x-6">
          {accounts.map((account) => (
            <a key={account.href} href={account.href} className="prose-link inline-flex min-h-11 items-center">
              WhatIfMate on {account.label}
            </a>
          ))}
        </div>
      </div>
      <div className="min-w-0 lg:col-span-8">
        <Showcase />
      </div>
    </section>
  );
}

export function WhatIfMateEngineering() {
  return (
    <>
      <section aria-labelledby="stages">
        <div className="grid gap-5 lg:grid-cols-12 lg:gap-x-6">
          <h2 id="stages" className={caseHeading}>One line, ten stages</h2>
          <p className="max-w-[62ch] text-lg lg:col-span-7 lg:col-start-6">
            Each stage reads a file and leaves one behind, so it can be checked or repeated on its own. Follow the opening line of a
            published video, from the first question to the upload.
          </p>
        </div>
        <div className="js-only mt-8">
          <Pipeline />
        </div>
        <noscript>
          <ol className="mt-8 grid gap-6 sm:grid-cols-2">
            {stages.map((stage) => (
              <li key={stage.name} className="border-t-2 border-accent pt-3">
                <h3 className="text-xl font-semibold">{stage.name}</h3>
                <p className="mt-1 text-muted">{stage.mode}. {stage.body}</p>
              </li>
            ))}
          </ol>
        </noscript>
      </section>

      <section aria-labelledby="renderer">
        <div className="grid gap-5 lg:grid-cols-12 lg:gap-x-6">
          <h2 id="renderer" className={caseHeading}>Choosing a renderer</h2>
          <div className="grid max-w-[62ch] gap-4 text-lg lg:col-span-7 lg:col-start-6">
            {renderer.intro.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        </div>
        <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-x-6">
          <RevealOnce className="lg:col-span-7">
            <Benchmark />
          </RevealOnce>
          <div className="lg:col-span-5">
            <dl>
              {renderer.findings.map((item) => (
                <div key={item.title} className="border-t border-rule py-5">
                  <dt className="text-xl font-semibold">{item.title}</dt>
                  <dd className="mt-2 max-w-[54ch] text-muted">{item.body}</dd>
                </div>
              ))}
            </dl>
            <p className="max-w-[54ch] border-t border-rule pt-5">{renderer.status}</p>
          </div>
        </div>
      </section>
    </>
  );
}

export function whatifmateData(project: Project) {
  const url = `${site.url}/projects/${project.slug}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    headline: `${project.title}: ${project.category}`,
    description: project.tagline,
    url,
    sameAs: accounts.map((account) => account.href),
    author: { '@type': 'Person', name: site.name, url: site.url },
    video: videos.map((video) => ({
      '@type': 'VideoObject',
      name: video.question,
      description: `${video.question} A short animated explainer from WhatIfMate.`,
      thumbnailUrl: `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`,
      uploadDate: video.published,
      duration: video.duration,
      embedUrl: `https://www.youtube.com/embed/${video.id}`,
      url: `https://www.youtube.com/shorts/${video.id}`,
    })),
  };
}
