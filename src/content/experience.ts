export type ExperienceKind = 'internship' | 'leadership' | 'virtual';

export type Experience = {
  id: string;
  organisation: string;
  role: string;
  dates: string;
  kind: ExperienceKind;
  /** Shown beside the role when the entry is not employment. */
  label?: string;
  summary: string;
  details: readonly string[];
};

export const experienceFilters = [
  { id: 'all', label: 'All' },
  { id: 'internship', label: 'Internships' },
  { id: 'leadership', label: 'Leadership' },
  { id: 'virtual', label: 'Virtual Experience' },
] as const;

export type ExperienceFilter = (typeof experienceFilters)[number]['id'];

export const experience: readonly Experience[] = [
  {
    id: 'algo-trading-society',
    organisation: 'University of Manchester Algorithmic Trading Society',
    role: 'Communications Officer',
    dates: '2026–present',
    kind: 'leadership',
    summary: 'Communications and outreach for the society.',
    details: ['Handle communications and outreach for competitions, workshops and speaker events.'],
  },
  {
    id: 'intelligence-society',
    organisation: 'Manchester Intelligence Society',
    role: 'Events Lead',
    dates: '2026–present',
    kind: 'leadership',
    summary: 'AI events, from speaker to venue.',
    details: ['Plan AI events.', 'Coordinate speakers, venues and logistics.'],
  },
  {
    id: 'jpmorgan-forage',
    organisation: 'JPMorgan Chase & Co. via Forage',
    role: 'Quantitative Research Virtual Experience',
    dates: 'June 2026',
    kind: 'virtual',
    label: 'Simulation',
    summary: 'A self-paced job simulation on credit risk, not employment at the bank.',
    details: [
      'Estimated default probability on approximately 10,000 loans.',
      'Grouped FICO scores into ten risk categories using dynamic programming.',
    ],
  },
  {
    id: 'dtu',
    organisation: 'Delhi Technological University',
    role: 'Full Stack Development Intern',
    dates: 'June–August 2025',
    kind: 'internship',
    summary: 'Server endpoints and the views connected to them.',
    details: [
      'Built Node.js and Express endpoints with validation and error handling.',
      'Connected EJS and Tailwind views.',
      'Documented the handover.',
    ],
  },
  {
    id: 'iiit-delhi',
    organisation: 'IIIT-Delhi',
    role: 'Machine Learning & AI Intern',
    dates: 'May–June 2025',
    kind: 'internship',
    summary: 'Model comparison for drug–target prediction.',
    details: [
      'Compared PyTorch and TensorFlow experiments for drug–target prediction.',
      'Standardised preprocessing.',
      'Exposed inference through a REST interface.',
    ],
  },
];

export function filterExperience(filter: ExperienceFilter): readonly Experience[] {
  return filter === 'all' ? experience : experience.filter((item) => item.kind === filter);
}
