export const site = {
  name: 'Aarush Sharma',
  url: 'https://portfolio.sharmaaarush.com',
  title: 'Aarush Sharma',
  description:
    'Aarush Sharma studies Computer Science at the University of Manchester and works across software engineering, quantitative finance and entrepreneurship.',
  study: 'Computer Science · University of Manchester',
  disciplines: ['Software Engineering', 'Quantitative Finance', 'Entrepreneurship'],
  email: 'aarushsharma.work@gmail.com',
  github: { url: 'https://github.com/ash-afk-1124' },
  linkedin: { url: 'https://www.linkedin.com/in/sharmaaarush/' },
  cvPath: '/aarush-sharma-cv.pdf',
} as const;

export const nav = [
  { label: 'Work', id: 'work' },
  { label: 'About', id: 'about' },
  { label: 'Experience', id: 'experience' },
  { label: 'Contact', id: 'contact' },
] as const;

export const about = [
  'I study Computer Science at the University of Manchester, building at the intersection of technology, finance and entrepreneurship.',
  'I enjoy environments where precision matters, progress is measurable and there’s always another level to reach. That mindset shapes everything from the software I build to the way I train.',
] as const;

/** Set at build time in next.config.ts from the files present in public/. */
export const assets = {
  hasCv: process.env.HAS_CV === 'true',
};
