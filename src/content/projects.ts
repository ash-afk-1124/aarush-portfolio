export type ProjectSlug =
  | 'the-crown-blackjack'
  | 'suited'
  | 'ai-video-studio'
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
  decisions: readonly { title: string; body: string }[];
  /** The path the illustration describes, repeated as text. */
  flow: { title: string; steps: readonly { name: string; body: string }[] };
  illustration: string;
  note?: string;
  links: readonly { label: string; href: string }[];
};

export const projects: readonly Project[] = [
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
    slug: 'ai-video-studio',
    title: 'AI Video Studio',
    tagline: 'A Python workflow that takes one question and assembles a short explainer.',
    category: 'Production workflow',
    ownership: 'Individual project',
    summary:
      'A command-line workflow for short vertical explainers. Narration, visuals and assembly are separate stages, each leaving files behind that can be checked or replaced on their own.',
    problem:
      'A forty-second video is a chain of small jobs, and a late change to one line of the script can undo all of them. I wanted a process where only the stage that changed has to run again, and where the facts are written down before anything is drawn.',
    contribution: [
      'Designed the stages and the files passed between them.',
      'Wrote the narration, drawing and assembly tools.',
      'Added the checks that run on every finished video.',
    ],
    stack: ['Python', 'Pillow', 'NumPy', 'FFmpeg'],
    decisions: [
      {
        title: 'Facts before frames',
        body: 'Every video begins with a specification and a separate sheet of facts. If a claim cannot be supported there, it does not reach the script.',
      },
      {
        title: 'Three stages, three outputs',
        body: 'Voice, visuals and assembly do not call each other. They exchange files, which makes each stage easy to inspect and cheap to repeat.',
      },
      {
        title: 'Checked before it is posted',
        body: 'Each run ends with a report on duration, format and loudness, plus a contact sheet of frames. Posting stays a manual step.',
      },
    ],
    flow: {
      title: 'The production sequence',
      steps: [
        { name: 'Question', body: 'A specification sets the script and a fact sheet supports it.' },
        { name: 'Narration', body: 'The script becomes a voice track, which fixes the timing.' },
        { name: 'Visuals', body: 'Frames are drawn in code to match that timing.' },
        { name: 'Assembly', body: 'FFmpeg joins picture and sound into a 1080 by 1920 video.' },
        { name: 'Check', body: 'A report and contact sheet are reviewed before anything is posted.' },
      ],
    },
    illustration: 'An illustration of the sequence, drawn for this site. It is not a frame from a video.',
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
