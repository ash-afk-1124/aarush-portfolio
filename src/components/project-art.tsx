import { ViewTransition } from 'react';
import type { Project } from '@/content/projects';
import { BlackjackHand } from './art/blackjack';
import { illustrations } from './art/illustrations';
import { FrameStrip } from './whatifmate/frame-strip';

/** The same artwork on the homepage and the case study, so the two can morph. */
export function ProjectArt({ project }: { project: Project }) {
  return (
    <ViewTransition name={`art-${project.slug}`} share="morph" default="none">
      <div>
        <Art project={project} />
      </div>
    </ViewTransition>
  );
}

function Art({ project }: { project: Project }) {
  if (project.slug === 'whatifmate') return <FrameStrip />;
  if (project.slug === 'the-crown-blackjack') return <BlackjackHand steps={project.flow.steps} />;
  const Illustration = illustrations[project.slug];
  return <Illustration />;
}
