# irmahs.dev

The landing page of Irma Houver Sing, live at [irmahs.dev](https://irmahs.dev): **IrmaOS**, a desktop of frosted-glass windows over a painted riverfront, in Paris or in Phnom Penh.

## What's on the page

- **The riverfront** behind the windows, at the city's own hour and in its own weather (see below). The switch in the top bar changes city, through a bank of clouds.
- **Windows.** The page opens on the profile and the local time. The others open from the icons on the left and from the dock, whose icons swell under a mouse. On a computer or a tablet a window can be dragged by its title bar. Green makes it bigger, yellow and red put it away. On a phone each window opens over the profile, one at a time, and the chat over that.
- **Profile:** name, role, languages, whether Irma is available, and her CV to download.
- **Local time:** the city's time and date, its sky, its temperature and its wind, with a flower whose lit petal is where the wind comes from.
- **Calendar:** the festivals of the calendars a visitor picks and the Moon's phases, a month at a time. It starts with the cultural traditions and the commercial holidays. A day shows one emoji and how many more there are; on a phone the events come one at a time.
- **Now playing:** what Irma is listening to on Spotify, with the album cover and progress. Clicking the song opens it on Spotify, and the control buttons are for show. When nothing is playing, Tokkae the gecko sings at her mic in 3D instead: play and pause are hers, previous and next change her mood (for you, angry, sad, happy, in love), and a click makes her jump and throw confetti.
- **Pigeons:** a click on a pigeon of the riverfront catches it, with a pop-up, and keeps it in the Pigeons folder. There are 145 to find, from common to legendary, and the pure white one is the rarest. Two can be caught a day, the same one twice included; after that they get away until midnight. Catching one again adds one to its count, and the pop-up says "+1". The folder shows each one caught with its rarity, how many times, and the city and day of the first; the others stay outlines. The collection is kept in that browser only.
- **A birthday surprise:** on 2 January, every visit starts with a burst of confetti and a wish for Irma ([`birthday.ts`](src/lib/birthday.ts)). With reduced motion, only the wish.
- **Apps:** Realms, Tools, Mini Games and Irma in Paris in the dock; the pantry spinner, the Tournament Leaderboard, the portfolio and Alma in the Projects folder. Each opens in the same tab, and the gecko at the top of its front page comes back here. The Tournament Leaderboard, made for tournament players, has no such way back, so it opens in a new tab.
- **Ask about me:** the round button in the bottom-right corner opens a chat bot that answers questions about Irma: her work, studies, skills and apps. It answers from her CV and this page ([`src/lib/about-me.ts`](src/lib/about-me.ts)) through [OpenRouter](https://openrouter.ai), called from the server so the API key never reaches the browser. Each visitor can ask 8 questions a minute.
- **Socials:** GitHub and LinkedIn, each opening in a new tab. Signed in with her own Google account, Irma sees a **replace my CV** button there and uploads a new PDF straight from the page, with no pull request: `PUT /api/cv` takes it only from this site's own page, only if the account service lets her open Alma Housila (the same admin list as Mini Games), and only a PDF under 10 MB. It is kept in the `cv` Docker volume, so it outlasts every deploy; until one is uploaded, the page serves the built-in one in `cv/`.
- **Sign in** with Google through the IrmaHS Labs account service ([irmahs-labs/auth](https://github.com/irmahs-labs/auth)). The session is shared by every `*.irmahs.dev` site.

## The riverfront

One canvas, drawn in the browser from Irma's pictures ([`src/lib/riverfront/`](src/lib/riverfront), started by [`scene.ts`](src/lib/riverfront/scene.ts)).

- **The hour:** the sky, the sun or the Moon in its real phase, and the lamps and windows that light up at night follow the city's own sunrise and sunset.
- **The weather:** clouds, fog, rain, snow and storms come from the same answer as the local time window, and the trees sway with the wind.
- **Life on the bank:** boats, pigeons and a vendor, a different one each day of the week. When it rains the vendor packs up and leaves, and the boats sail off. A click on the scene sends someone for a walk.
- **The pigeons** ([`roosts.ts`](src/lib/riverfront/roosts.ts)) come and go by themselves, each one drawn by its rarity ([`pigeons.ts`](src/lib/pigeons.ts)), which is its pattern's, whatever its colour, and never the same one twice at once. Six stand on the quay and two in the flowers, or on the dock where the screen is too narrow for the flowers. They leave when it rains and when the scene sleeps.
- **It sleeps** from 2:20 AM until sunrise, on each city's own clock.
- **Between the cities,** a bank of clouds in both skies' colours ([`journey.ts`](src/lib/riverfront/journey.ts)) crosses on a layer of its own, which the browser moves by itself, so nothing else on the page makes it stutter. It waits for a city that is still loading.
- **With reduced motion** the scene holds still, and the city changes at once.

While developing, `?weather=63&time=21.5&day=4` shows rain, half past nine in the evening and Friday's vendor.

The pictures in `public/riverfront/` and `public/icons/` are made from Irma's artwork by `scripts/riverfront-art.mjs` and `scripts/irmaos-icons.mjs`, and those of the collection in `public/pigeons/` by `scripts/pigeon-pictures.mjs`.

## Tokkae and Coq, for later

The walking Tokkae, its friend Coq and the patch notes are not on this version of the page. Their code is kept for when they come back: [`tokkae-brain.ts`](src/lib/tokkae-brain.ts), [`tokkae-buddy.ts`](src/lib/tokkae-buddy.ts), [`coq.ts`](src/lib/coq.ts), [`tokkae.tsx`](src/components/tokkae.tsx) and [`playmate-switch.tsx`](src/components/playmate-switch.tsx).

## Changelogs

There are two:

- [`CHANGELOG.md`](CHANGELOG.md): a summary of every pull request, for people working on the site.
- [`src/lib/changelog.ts`](src/lib/changelog.ts): the release notes Tokkae used to announce, in its voice. Nothing shows them until the patch notes come back.

## Stack

- [Next.js 16](https://nextjs.org) (App Router) with React 19 and strict TypeScript. This version of Next.js is newer than most AI assistants know: read the guides in `node_modules/next/dist/docs/` before changing framework code.
- Plain CSS in [`src/app/globals.css`](src/app/globals.css), with the glass, the colours and the sizes as CSS custom properties. The riverfront is Canvas 2D, with no library.
- [three.js](https://threejs.org) for the 3D Tokkae ([`src/lib/tokkae-3d`](src/lib/tokkae-3d)), made of code alone, with no model file. It is fetched only once the music window is open and quiet; a browser without WebGL 2 gets her in pixels, in the same five moods ([`src/lib/pixel-songs.ts`](src/lib/pixel-songs.ts)).
- [Ultracite](https://www.ultracite.ai) (oxlint, oxfmt and the anti-slop rules) for linting and formatting.
- Docker for deployment, behind Caddy from [irmahs-labs/proxy](https://github.com/irmahs-labs/proxy).

## Project layout

```
src/
  app/          layout, page, global styles, tab icon, /api/now-playing, /api/chat, /api/cv, the CV download
  components/   the page's pieces: windows, top bar, dock, riverfront
  hooks/        clock, screen size, reduced motion, the dock, saved choices, session, Spotify
  lib/          apps, socials, cities, sky maths, weather, the riverfront, the calendar, Spotify, the chat bot
public/apps/    the apps' screenshots
public/icons/   the dock's, the weather's and the cities' icons, made by scripts/irmaos-icons.mjs
cv/             the built-in CV, until one is uploaded from the page
```

## Running it locally

You need Node 22.18 or newer.

```bash
npm install
```

```bash
cp .env.example .env
```

```bash
npm run dev
```

Then open http://localhost:3000.

### Environment

| Variable | What it's for |
| --- | --- |
| `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `SPOTIFY_REFRESH_TOKEN` | Read what's playing on Spotify. Without them the player shows Tokkae singing. |
| `OPENROUTER_API_KEY` | The chat bot's answers, from [OpenRouter](https://openrouter.ai/keys). Without it the chat says it can't answer. |
| `OPENROUTER_MODEL` | Optional, for trying another model locally: the OpenRouter model the chat bot uses. Defaults to `openrouter/auto`, OpenRouter's Auto Router, which picks a model for each question; that is what the deploy uses. |
| `NEXT_PUBLIC_AUTH_URL` | The account service for sign in. Defaults to `https://auth.irmahs.dev`. |
| `CV_DIR` | Optional: where a CV uploaded from the page is kept. Defaults to `data/`, which is the `cv` volume in production. |

On `localhost` the sign-in check is blocked by CORS, since the account service only allows `*.irmahs.dev`. The button simply doesn't appear, which is expected.

### Scripts

| Command                      | Does                              |
| ---------------------------- | --------------------------------- |
| `npm run dev`                | Development server                |
| `npm run build`, `npm start` | Production build and server       |
| `npm run typecheck`          | `tsc --noEmit`                    |
| `npm test`                   | Unit and component tests (Vitest) |
| `npm run test:watch`         | The same, rerunning on changes    |
| `npm run check`              | Lint and format check (Ultracite) |
| `npm run fix`                | Fix what Ultracite can            |

### Tests

The tests sit next to what they test, as `*.test.ts` and `*.test.tsx` under `src/`, and run with [Vitest](https://vitest.dev) in jsdom, set up as in Next.js's Vitest guide ([`vitest.config.mts`](vitest.config.mts)). They cover:

- **Data:** every app links over https and has a screenshot in `public/`, and the changelog is dated and in order. Each legal page has its own link preview.
- **Pure logic:** the sky maths, weather codes, Spotify's answers and its ten-second cache, the now-playing route and its fallback, the chat route (what it sends OpenRouter, malformed questions, the rate limit and its fallback), the CV routes (who may replace it, other sites' pages, PDFs only, the size limit, and the built-in fallback), and the sign-in link.
- **The singing Tokkae:** in 3D, her poses in each mood, her scenes, which stand still while time does, and the confetti; in pixels, the story each mood tells.
- **Tokkae and Coq:** their frames, how Tokkae reacts and how often it plays each game, and how Coq moves, faces and picks its animation.
- **The riverfront:** its light through the day, who is out in which weather, and the clouds between the cities.
- **The pigeons:** how rare each one is, never two alike at once, two catches a day, and what is kept in the browser.
- **Components,** with React Testing Library: the desktop and its windows, the dock, the calendar, the player, the singing emote and the chat.

They fake `fetch`, timers and `ResizeObserver` but never mock the app's own modules.

## Working on it

- **Pull before making changes.** Start from the latest `origin/main`. If your branch's PR is already merged, start a new branch.
- **Name branches after what they do:** `<type>/<feature-name>`, for example `feat/contact-form` or `fix/dark-mode-contrast`. Types are `feat`, `fix`, `chore`, `docs` and `refactor`.
- **Test and lint before you commit.** CI runs `npm run check`, `npm run typecheck`, `npm test` and `npm run build` on every pull request to `main`, then starts the server for a smoke test. With Claude Code, a hook runs Ultracite on every file it edits.

## Deployment

Every push to `main` deploys to the server through GitHub Actions ([`deploy.yml`](.github/workflows/deploy.yml)):

1. It writes `.env` from the repository secrets (Spotify's three and `OPENROUTER_API_KEY`), sent over SSH stdin so the secrets never appear in a command line.
2. It builds the Docker image and starts it on the server's shared `proxy` network.
3. Caddy, from [irmahs-labs/proxy](https://github.com/irmahs-labs/proxy), serves it at irmahs.dev.

## Credits

- Fonts are Fredoka, Nunito and Kantumruy Pro, from Google Fonts.

## Licence

See [LICENSE](LICENSE).
