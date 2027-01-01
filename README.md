# Aarush Sharma, portfolio

The source of [portfolio.sharmaaarush.com](https://portfolio.sharmaaarush.com): a fast, accessible portfolio with five project case studies, built with Next.js and TypeScript.

## Features

- Five case studies, including a blackjack hand you can step through and an interactive tour of a video production pipeline
- Dark and light themes, with a 500 ms sweep between them and no flash on load
- Eased scrolling for mouse wheels and section links, with trackpads and touch left native
- Filterable experience timeline that expands in place
- Contact form with server-side validation, spam controls and delivery through Resend
- Works without JavaScript, by keyboard and with reduced motion
- Tested from 280 px phones to 5120 px ultrawides in Chromium, Firefox and WebKit

## Technologies

| Area | Choice |
| --- | --- |
| Framework | Next.js (App Router), React |
| Language | TypeScript, strict |
| Styling | Tailwind CSS, CSS scroll timelines, View Transitions API |
| Motion | Motion for React, Lenis |
| Email and validation | Resend, Zod |
| Testing | Vitest, Playwright, axe |
| Hosting | Vercel |

## Architecture

```text
src/
  app/          Routes, metadata, social images and the contact Server Action
  components/   Interface; client components only where there is interaction
    art/        Project illustrations
  content/      All site copy and data, typed
  lib/          Validation, email and wheel detection
  fonts/        Self-hosted fonts and their licences
tests/
  unit/         Content, validation, mail and scroll logic
  e2e/          Browser tests across three engines
```

- **Static first.** Every page is prerendered. Only the contact form runs on a server.
- **Content is data.** Pages read from `src/content`, so copy changes do not touch components.
- **Final state first.** The server renders finished content, and scripts only add motion to it.
- **Email keys stay on the server.** The form posts to a Server Action, and the visitor is told a message was sent only once the provider accepts it.

## Local setup

Requires Node.js 22 or later.

```bash
git clone https://github.com/ash-afk-1124/aarush-portfolio.git
cd aarush-portfolio
npm install
cp .env.example .env.local   # optional, for the contact form
npm run dev
```

Then open http://localhost:3000. Without the environment variables the site runs normally, and the form says that the message was not sent.

| Variable | Purpose |
| --- | --- |
| `RESEND_API_KEY` | Resend API key with sending access |
| `CONTACT_FROM_EMAIL` | Sender on a domain verified in Resend |
| `CONTACT_TO_EMAIL` | Optional recipient override |

If `public/aarush-sharma-cv.pdf` exists at build time, the homepage offers it as a download.

## Checks

```bash
npm run lint
npm run typecheck
npm test
npx playwright install                 # once
npm run build && npm run test:e2e
```

Browser tests use dummy keys and a stubbed email provider, so they never send mail.

## Fonts

Archivo, Instrument Sans and JetBrains Mono are used under the SIL Open Font Licence. The licences are in `src/fonts/`.
