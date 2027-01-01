export type SkillGroup =
  | { name: string; type: 'items'; items: readonly { name: string; score: number; projects?: readonly string[] }[] }
  /** One score for the whole category. The members are deliberately not scored. */
  | { name: string; type: 'category'; score: number; members: readonly string[]; projects?: readonly string[] };

export const skills: readonly SkillGroup[] = [
  {
    name: 'Languages',
    type: 'items',
    items: [
      { name: 'Python', score: 9, projects: ['whatifmate', 'spotify-playlist-creator'] },
      { name: 'Java', score: 9 },
      { name: 'SQL', score: 9 },
      { name: 'JavaScript', score: 8 },
      { name: 'TypeScript', score: 7, projects: ['the-crown-blackjack', 'suited'] },
      { name: 'C', score: 7 },
    ],
  },
  {
    name: 'Frontend',
    type: 'items',
    items: [
      { name: 'HTML', score: 9 },
      { name: 'CSS', score: 9 },
      { name: 'Tailwind CSS', score: 8 },
      { name: 'React', score: 7, projects: ['the-crown-blackjack'] },
    ],
  },
  {
    name: 'Backend',
    type: 'items',
    items: [
      { name: 'Node.js', score: 7 },
      { name: 'Express.js', score: 6 },
      { name: 'EJS', score: 7 },
      { name: 'REST APIs', score: 7, projects: ['spotify-playlist-creator'] },
    ],
  },
  { name: 'Fundamentals', type: 'category', score: 9, members: ['DSA', 'OOP', 'Databases', 'Software engineering'], projects: ['whatifmate'] },
  { name: 'Development', type: 'category', score: 8, members: ['Git', 'GitHub', 'GitLab', 'Vercel', 'CI/CD'] },
  { name: 'AI Development', type: 'category', score: 8, members: ['Claude Code', 'AI-assisted workflows'], projects: ['whatifmate'] },
  { name: 'AI & ML', type: 'category', score: 7, members: ['PyTorch', 'TensorFlow'] },
];

export const education = [
  {
    institution: 'University of Manchester',
    award: 'BSc (Hons) Computer Science',
    dates: '2025–2028',
    note: 'Relevant modules across the degree include Algorithms and Data Structures, AI, Machine Learning, Distributed Systems, Database Systems, Software Engineering and Visual Computing. The degree is in progress.',
  },
  {
    institution: 'Bal Bharati Public School, Pitampura',
    award: 'Physics, Chemistry and Mathematics',
    dates: '2011–2025',
    note: 'Scholar Badge for six consecutive years.',
  },
] as const;

export const certifications = [
  { name: 'CS50 Python', issuer: 'Harvard' },
  { name: 'AI & ML Foundations', issuer: 'IIT Delhi' },
  { name: 'Full-Stack Web Development Bootcamp', issuer: null },
  { name: 'Data Structures & Algorithms', issuer: 'Python and Java' },
] as const;
