import { describe, expect, it } from 'vitest';
import { experience, experienceFilters, filterExperience } from '@/content/experience';
import { skills } from '@/content/profile';
import { getNextProject, getProject, projects } from '@/content/projects';

describe('projects', () => {
  it('has exactly the five agreed projects', () => {
    expect(projects.map((p) => p.slug)).toEqual([
      'the-crown-blackjack', 'whatifmate', 'suited', 'finsight', 'spotify-playlist-creator',
    ]);
  });
  it('links each project to the next and wraps around', () => {
    expect(getNextProject('the-crown-blackjack').slug).toBe('whatifmate');
    expect(getNextProject('whatifmate').slug).toBe('suited');
    expect(getNextProject('spotify-playlist-creator').slug).toBe('the-crown-blackjack');
  });
  it('returns nothing for an unknown slug', () => expect(getProject('nope')).toBeUndefined());
});

describe('experience', () => {
  it('splits every entry across the filters exactly once', () => {
    const split = experienceFilters.filter((f) => f.id !== 'all').flatMap((f) => filterExperience(f.id));
    expect(split).toHaveLength(experience.length);
    expect(new Set(split.map((e) => e.id)).size).toBe(experience.length);
  });
  it('labels the virtual experience as a simulation', () => {
    expect(filterExperience('virtual').every((e) => e.label === 'Simulation')).toBe(true);
  });
});

describe('skills', () => {
  it('scores within ten and links only to real projects', () => {
    for (const group of skills) {
      const scores = group.type === 'items' ? group.items.map((i) => i.score) : [group.score];
      for (const score of scores) expect(score >= 1 && score <= 10).toBe(true);
      const slugs = group.type === 'items' ? group.items.flatMap((i) => i.projects ?? []) : (group.projects ?? []);
      for (const slug of slugs) expect(getProject(slug)).toBeDefined();
    }
  });
});
