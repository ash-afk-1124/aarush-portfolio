import { getProject, projects } from '@/content/projects';
import { site } from '@/content/site';
import { socialImage, socialSize } from '@/lib/social-image';

export const size = socialSize;
export const contentType = 'image/png';
export const alt = 'Project case study by Aarush Sharma';

export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const project = getProject((await params).slug);
  const words = (project?.title ?? site.name).split(' ');
  // Short words share a line, so no title needs more than three.
  const lines = words.reduce<string[]>((all, word) => {
    const last = all.at(-1);
    if (last && `${last} ${word}`.length <= 9) return [...all.slice(0, -1), `${last} ${word}`];
    return [...all, word];
  }, []);
  // One long word needs a smaller size to clear the slash.
  const longest = Math.max(...lines.map((line) => line.length));
  return socialImage(lines, `${site.name}, case study`, lines.length > 2 ? 152 : longest > 9 ? 176 : 200);
}
