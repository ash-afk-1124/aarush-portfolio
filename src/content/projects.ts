import { channel, stages } from './whatifmate';

export type ProjectSlug =
  | 'whatifmate'
  | 'the-crown-blackjack'
  | 'suited'
  | 'finsight'
  | 'spotify-playlist-creator';

export type Project = {
  slug: ProjectSlug;
  title: string;
  /** One line, used on the homepage and as the page description. */
  tagline: string;
  category: string;
  ownership: 'Individual project' | 'University team project';
  summary: string;
  problem: string;
  contribution: readonly string[];
  stack: readonly string[];
  /** Tested, but not part of the main production path. */
  experimental?: readonly string[];
  decisions: readonly { title: string; body: string }[];
  /** The path the illustration describes, repeated as text. */
  flow: { title: string; steps: readonly { name: string; body: string }[] };
  illustration: string;
  note?: string;
  links: readonly { label: string; href: string }[];
};

export const projects: readonly Project[] = [
  {
    slug: 'whatifmate',
    title: 'WhatIfMate',
    tagline: 'A production engine that turns daft hypothetical questions into narrated 3D explainers.',
    category: 'AI Video Production Engine',
    ownership: 'Individual project',
    summary:
      'An independent entertainment channel, and the automated system that makes its videos. It combines AI-assisted storytelling, GPU-rendered 3D animation, generated narration and programmatic editing, and it runs on a laptop.',
    problem:
      'A one-minute explainer needs research, a script, narration, animation, editing and checking, and a late change to one line can undo most of it. I wanted to automate the stages that repeat, keep the creative decisions in human hands, and hold a steady standard on a machine with 8 GB of memory.',
    contribution: [
      'Came up with the channel, its voice and the rules every script follows.',
      'Shaped the architecture: which stages exist, what passes between them and what may run unattended.',
      'Directed the development. Claude Code wrote most of the code and drafts the scripts. I set the requirements, reviewed the results and decided what stayed.',
      'Set up the renderer comparison, weighed the measurements and chose the direction.',
      'Judge the picture and the voice, and send work back when it falls short.',
      'Run the channel and publish every video by hand.',
    ],
    stack: ['Python', 'ModernGL (OpenGL)', 'GLSL', 'NumPy', 'Pillow', 'FFmpeg', 'Chatterbox speech', 'Whisper recognition', 'Claude Code'],
    experimental: ['Blender'],
    decisions: [
      {
        title: 'The voice sets the clock',
        body: 'Shots, captions, effects and music are tied to spoken words, not to seconds. When a line changes, everything attached to it moves too.',
      },
      {
        title: 'Scenes are written as shaders',
        body: 'The 3D worlds are small GPU programs that work out shape, light and movement from the current time. A shared kit supplies figures, shadows and lighting, so each new scene starts with most of its parts.',
      },
      {
        title: 'Stages exchange files',
        body: 'The script, voice, timeline and picture are separate steps. Recorded voices are kept, so changing a shot does not mean recording the narration again.',
      },
      {
        title: 'Interrupted work carries on',
        body: 'The queue skips finished videos and tries again once after an error. The newest version also saves each render in ten-second parts, so a stopped one resumes from the last whole part.',
      },
      {
        title: 'Only replaceable files are deleted',
        body: 'Files are sorted into safe to remake, ask first and never delete. One clean-up on 1 January 2027 recovered 6.6 GB, mostly test renders.',
      },
    ],
    flow: { title: 'One line, ten stages', steps: stages },
    illustration: 'Frames from three published videos.',
    links: [{ label: 'Visit the channel', href: channel.href }],
  },
  {
    slug: 'the-crown-blackjack',
    title: 'The Crown Blackjack',
    tagline: 'A blackjack table for the browser, with the rules kept apart from the interface.',
    category: 'Browser simulator',
    ownership: 'Individual project',
    summary:
      'A blackjack simulator written in React and TypeScript. It deals from a six-deck shoe and handles splits, doubles, surrender and insurance, and it keeps your statistics between visits. The credits are fictional.',
    problem:
      'Blackjack looks simple until a hand is split twice, one half is doubled and the dealer is showing an ace. Each of those cases changes what a player may do next and what they are owed. I wanted the rules to be correct first, and the table to feel good second, without one getting tangled in the other.',
    contribution: [
      'Wrote the rules engine: shoe, hand values, permitted actions and payouts.',
      'Built the table interface, the betting flow and the statistics view.',
      'Set the house rules and the edge cases around split hands and insurance.',
    ],
    stack: ['React', 'TypeScript', 'Web Crypto API', 'Vite'],
    decisions: [
      {
        title: 'The engine knows nothing about the screen',
        body: 'Shuffling, hand totals and payouts are plain functions in their own module. The interface asks what is allowed and draws the answer, so a rule can change without touching a component.',
      },
      {
        title: 'Shuffled with Web Crypto',
        body: 'Random values come from crypto.getRandomValues. Values that would favour some positions are rejected and drawn again, then a Fisher–Yates shuffle orders the shoe.',
      },
      {
        title: 'Money is counted in whole pence',
        body: 'A blackjack pays 3:2, which quickly produces halves. Holding balances as integers avoids the rounding drift of decimal arithmetic.',
      },
      {
        title: 'Split hands are not blackjacks',
        body: 'An ace and a ten after a split count as 21, not as a blackjack, so they pay even money. The engine tracks where a hand came from to tell the two apart.',
      },
    ],
    flow: {
      title: 'One hand, five moves',
      steps: [
        { name: 'Deal', body: 'You hold a pair of eights. The dealer shows a six, with one card face down.' },
        { name: 'Split', body: 'The eights become two hands, each with its own stake.' },
        { name: 'Draw', body: 'The first hand makes 11. The second makes 18 and stands.' },
        { name: 'Double', body: 'The first hand doubles its stake, takes one card and finishes on 20.' },
        { name: 'Settle', body: 'The dealer turns over 16, draws a three and stands on 19. One hand wins, one loses.' },
      ],
    },
    illustration: 'An illustrative hand, drawn for this site. It is not a screenshot of the game.',
    links: [{ label: 'Play the live version', href: 'https://thecrownblackjack.sharmaaarush.com' }],
  },
  {
    slug: 'suited',
    title: 'SUITED',
    tagline: 'A digital wardrobe that turns photographs of your clothes into outfits.',
    category: 'Wardrobe and outfit generator',
    ownership: 'Individual project',
    summary:
      'A personal wardrobe that starts with a photograph of each garment. Categories, colours and occasion tags turn those photographs into something that can be searched, and then into outfit suggestions.',
    problem:
      'Most people own more combinations than they can remember. A folder of photographs does not help, because a photograph does not say that a shirt is formal, or that it sits well with navy. The useful step is the one between the picture and the outfit.',
    contribution: [
      'Designed the path from upload to catalogue to outfit.',
      'Built the web application and its database.',
      'Built the separate image service and the outfit scoring.',
    ],
    stack: ['TypeScript', 'React', 'PostgreSQL', 'Python', 'FastAPI', 'ONNX Runtime'],
    decisions: [
      {
        title: 'Suggested, then confirmed',
        body: 'The image service removes the background, crops the garment and suggests its type, colours and pattern. Nothing enters the wardrobe until a person has checked those suggestions.',
      },
      {
        title: 'Filter first, score second',
        body: 'Occasion tags and garment categories remove combinations that cannot work. What remains is scored on colour, occasion, formality, silhouette, weather and finishing pieces.',
      },
      {
        title: 'Image work runs in a queue',
        body: 'Processing a photograph takes longer than a page should wait. Uploads become jobs for a separate Python service, so the interface stays responsive.',
      },
      {
        title: 'Access is enforced in the database',
        body: 'Row-level security ties every garment to its owner, so a mistake in the application code does not expose someone else’s wardrobe.',
      },
    ],
    flow: {
      title: 'From photograph to outfit',
      steps: [
        { name: 'Upload', body: 'A photograph is checked and stripped of its metadata. The original is kept.' },
        { name: 'Catalogue', body: 'The garment is cut out, given a category and occasion tags, then confirmed by hand.' },
        { name: 'Outfit', body: 'Tags narrow the wardrobe and scoring ranks the combinations that are left.' },
      ],
    },
    illustration: 'An illustration of the process, drawn for this site. It is not a screenshot.',
    note: 'SUITED sits behind a private sign-in, so there is no public demo. Its image processing has been tested on synthetic garments only, so I make no claim about its accuracy on real wardrobes.',
    links: [],
  },
  {
    slug: 'finsight',
    title: 'FinSight',
    tagline: 'Student budgeting that shows what one purchase does to the rest of the month.',
    category: 'Student budgeting',
    ownership: 'University team project',
    summary:
      'A first-year university team project to help students plan their spending. My part covered budget allocation, spending breakdowns and overdraft warnings.',
    problem:
      'A bank balance says what is left, not whether it is enough. Student money tends to arrive in large, infrequent payments and leave in small, frequent ones, so the warning usually comes after the overdraft does.',
    contribution: [
      'Budget allocation: dividing the money available between categories.',
      'Spending breakdowns: showing where it went.',
      'Overdraft warnings: flagging trouble while there is still time to act.',
    ],
    stack: [],
    decisions: [
      {
        title: 'Every entry has a category',
        body: 'A purchase counts against one part of the budget. That is what lets a single entry update the breakdown and the remaining allowance together.',
      },
      {
        title: 'Warn before, not after',
        body: 'A warning is only useful if it arrives before the overdraft, so it is tied to the budget as entries are added.',
      },
    ],
    flow: {
      title: 'What one entry changes',
      steps: [
        { name: 'Entry', body: 'A purchase of £18 is recorded under food.' },
        { name: 'Allocation', body: 'The food budget moves from £62 to £80 spent, out of £100.' },
        { name: 'Warning', body: 'With £20 left in the category, the budget shows a warning.' },
      ],
    },
    illustration: 'An illustration with invented figures, drawn for this site. It is not a screenshot.',
    note: 'This was a team project. The other parts of FinSight were the work of my teammates.',
    links: [],
  },
  {
    slug: 'spotify-playlist-creator',
    title: 'Spotify Playlist Creator',
    tagline: 'Pick a date and get that week’s Billboard Hot 100 as a playlist.',
    category: 'Small tool',
    ownership: 'Individual project',
    summary:
      'A small Python tool. Give it a date, and it reads the Billboard Hot 100 for that week, finds the songs on Spotify and saves them as a playlist in your account.',
    problem:
      'Charts are a good way back to a particular moment, but rebuilding one by hand means a hundred searches. The two halves already exist on the web. The work is in joining them.',
    contribution: [
      'Built the desktop window and its date validation.',
      'Wrote the chart reader and the song search.',
      'Connected Spotify accounts through OAuth.',
    ],
    stack: ['Python', 'Tkinter', 'Beautiful Soup', 'Spotify Web API', 'OAuth'],
    decisions: [
      {
        title: 'Dates are checked first',
        body: 'An impossible date is caught in the window, before any request leaves the computer.',
      },
      {
        title: 'Permission only for playlists',
        body: 'The tool asks Spotify for permission to change playlists. Access is refreshed with OAuth tokens, so it never handles a password.',
      },
    ],
    flow: {
      title: 'From date to playlist',
      steps: [
        { name: 'Date', body: 'Choose any day. The chart for that week is used.' },
        { name: 'Chart', body: 'The titles are read from the Billboard Hot 100 page.' },
        { name: 'Match', body: 'Each title is searched for on Spotify.' },
        { name: 'Playlist', body: 'The songs that were found are added to a new playlist.' },
      ],
    },
    illustration: 'An illustration of the process, drawn for this site. No chart data or music is reproduced.',
    links: [],
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

export function getNextProject(slug: ProjectSlug): Project {
  const index = projects.findIndex((project) => project.slug === slug);
  return projects[(index + 1) % projects.length] as Project;
}
