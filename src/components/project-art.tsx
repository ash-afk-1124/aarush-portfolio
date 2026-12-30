import { ViewTransition } from 'react';
import type { Project } from '@/content/projects';
import { BlackjackHand } from './art/blackjack';
import { illustrations } from './art/illustrations';

/** The same artwork on the homepage and the case study, so the two can morph. */
export function ProjectArt({ project }: { project: Project }) {
  if (project.slug === 'the-crown-blackjack') {
    return (
      <ViewTransition name={`art-${project.slug}`} share="morph" default="none">
        <div>
          <BlackjackHand steps={project.flow.steps} />
        </div>
      </ViewTransition>
    );
  }
  const Illustration = illustrations[project.slug];
  return (
    <ViewTransition name={`art-${project.slug}`} share="morph" default="none">
      <div>
        <Illustration />
      </div>
    </ViewTransition>
  );
}
