# Changelog

Every change to irmahs.dev, newest first, one entry per pull request. The release notes Tokkae announces on the page live in [`src/lib/changelog.ts`](src/lib/changelog.ts).

## 30 December 2026

- **#126 An archive of every look:** `/archive` shows how the Portfolio, irmahs.dev, the Tournament Leaderboard, Realms and the Court of Draconia have looked over time, oldest to newest, with the month and the main technologies of each version (`src/lib/archive.ts`, pictures in `public/archive/`). The old light switch is back, for the pictures only: light or dark, with desktop or phone beside it. A version that only ever had one mode keeps it, with a small sun or moon by its month. It is unlisted: nothing links to it, it isn't in the sitemap, and search engines are asked to leave it out.

## 28 December 2026

- **#124 The Eiffel Tower lit without its bugs:** at night its lights also gilded the chimney pots, the roofs and the treetops at its feet, cut off on a straight line, and left dark patches in its lattice, where the painting has the day's sky or greener iron between the beams. The light now stops where the roofs and trees in front of the tower start (`FEET` in `src/lib/riverfront/lights.ts`) and fades behind them, and all of the tower glows in one gold, by how bright the painting is and not by its colour.

## 26 December 2026

- **#123 The apps open in the same tab:** Realms, Tools, Mini Games, Irma in Paris, the pantry spinner, the Portfolio and Alma open in place of the page instead of in a new tab, and each now has the gecko at the top of its page to come back here. The Tournament Leaderboard, made for tournament players, stays as it is and still opens in a new tab (`newTab` in `src/lib/apps.ts`). Their screenshots in `public/apps/` are retaken with the gecko, Irma in Paris on its rail page and the Portfolio as the paper map it is now.

## 24 December 2026

- **#121 Tokkae sings in 3D:** while Spotify is quiet, the music window is a stage with Tokkae in the round at her mic, in place of the small pixel one. Play and pause hold her song and take it up again, and previous and next change her mood, five of them in place of the ten songs: for you, angry (fire, thunderclouds and lightning), sad (heavy rain, black smoke over her head, tears), happy (a double rainbow and butterflies) and in love (hearts, balloons and red birds). A click makes her jump and throw confetti, then she goes on with her song. She is built from code with three.js (`src/lib/tokkae-3d/`), with no model file: `motions.ts` says where every part of her is at a moment of a mood, `props.ts` what is round her, and `stage.ts` draws it. Everything follows from the time alone, so a pause holds the whole scene. The code, 150 KB, is fetched only once the music window is open and quiet, and nothing is drawn while she is paused or out of sight. With reduced motion she waits for a press on play, and changes mood at once. A browser without WebGL 2 shows her in pixels instead, in five wide scenes that match, each a story of six seconds on loop (`src/lib/pixel-songs.ts`): fire then a thunderstorm, tears then a thunderstorm, a rainbow then butterflies, and hearts, then balloons, then birds. They take the place of the ten pixel songs.
- **#120 A birthday surprise:** on Irma's birthday, 2 January where the visitor is, each visit starts with a burst of confetti from the bottom corners and "Happy birthday to Irma!" at the top, for eight seconds. Neither takes a click. A visitor who asked for less motion gets the wish without the confetti. The confetti is drawn on a canvas by `src/lib/confetti.ts`, with no new package.
- **#119 A calmer calendar, and a phone screen that stays still:** a visitor who hasn't picked any calendar starts with the cultural traditions and the commercial holidays, where there was only the Moon (`DEFAULT_CALENDARS` in `src/lib/festival-calendar/groups.ts`); whoever already picked theirs, or took them all off, keeps that. A day shows one emoji, of what starts on it first, and "+1" or more for the rest. On a phone the events come one at a time between two arrows, in place of a list to scroll. "Done", over the calendars to pick, is a light button with a tick, unlike the calendars beside it. The page no longer scrolls on an upright phone: what's on it draws closer on a shorter screen, and from 540 to 600 px tall the profile and the calendar go without their title bars. Only the pigeons' board and a long chat scroll; a phone on its side still scrolls the page. The three window buttons are closer together on a phone, and the green one no longer makes a window bigger: it is only there for its colour. Windows grow out of the dock or their folder as they open, and fade as they close, unless the visitor asked for less motion.

## 23 December 2026

- **#118 Pigeons are solid at night:** the lamps' reflections and the boats' lights on the river shone through the two pigeons close to us, most of all on the dock: they are drawn last, and only the flowers and the boats hid them. The pigeons now hide them too (`shadeReflections` in `src/lib/riverfront/birds.ts`). The pop-up of a pigeon caught before says only "+1", where a new one says "New!"; how many times it was caught is in the Pigeons window.
- **#117 Pigeon collection:** the riverfront's pigeons can be caught. A click on one shows a pop-up with its name and rarity and keeps it in a new Pigeons folder, under Music. There are 145, from common to legendary, and the pure white one is the rarest, about one landing in 200. Rarity goes by the pattern, whatever the colour: bar, check, grizzle, dirty and almond are common, spread, T-check, bronze stencil, smoky and mottle uncommon, barless, pied, indigo and opal epic, and the others rare. Two can be caught a day (`PER_DAY` in `src/lib/pigeon-collection.ts`), counted from midnight where the visitor is; any more get away, and two small pigeons in the pop-up and the window's title bar show how many are left. They now come and go at random, never the same one twice at once; on a screen too narrow for the flowers, two of them stand on the dock. The scene doesn't wait for their pictures, which are only fetched when there are some to see. One caught before gets a "+1" that jumps into its number, and the board shows that number too. The window shows the pigeon picked in the city it was first caught in, over a board of all 145, with an outline for each one still to find. The collection is kept in the browser (`pigeons` and `pigeons-today` in localStorage). The scene itself now takes the clicks that send a walker, as iPhones pass on a tap only to what listens for it.
  - **The riverfront** gets the last five small animations of the mockup: the weather's icon floats in its window, a vendor with a cart stays turned to a customer for the whole sale, umbrellas close one after another once the rain stops, lightning leaves a soft glow across the river, and the dock's icons darken when pressed. The strongest storm (code 99) now always flashes more often and drops bigger hailstones, whatever the rain gauge says.
- **#115 IrmaOS:** a whole new landing page for the New Year, a desktop of frosted-glass windows over a painted riverfront in Paris or Phnom Penh.
  - **The riverfront** (`src/lib/riverfront/`) is one canvas drawn from Irma's pictures at the city's own hour and in its own weather: the sun or the Moon in its phase, lamps and lit windows at night, rain, snow, fog and storms, trees that sway with the wind, boats, pigeons and a vendor for each day of the week. In the rain the vendor packs up and the boats leave. A click sends someone for a walk. It sleeps from 2:20 AM until sunrise. Changing city sails through a bank of clouds on a layer the browser moves by itself.
  - **The windows** open from the icons and from a dock whose icons swell under a mouse; the profile and the local time are open to start with. On a phone each opens over the profile, one at a time. The calendar is a month at a time, with an emoji for each festival. The local time gives the wind, with a flower whose lit petal is where it comes from.
  - **Ask about me** is a round button in the corner. The icons are Irma's own, made for the web by `scripts/irmaos-icons.mjs`, and the scene's pictures by `scripts/riverfront-art.mjs`.
  - **Gone, for now:** the walking Tokkae, Coq and the playmate switch, the patch notes, and the light and dark switch. The code of all but the last is kept.
  - The link preview, `llms.txt`, the README and what the chat bot knows of the page describe the new one.
- **#116 Two eves and a birthday in the calendar:** Christmas Eve shows with the Christian and the commercial holidays, like Christmas, New Year's Eve with the cultural traditions, and Irma's birthday, on 2 January, with the commercial holidays.

## 22 December 2026

- **#113 Festival calendars by religion, region and occasion:** the calendars to pick mixed regions with religions. A festival now goes to its religion if it has one (Buddhist, Christian, Hindu, Islamic, Jewish, Orthodox Christian, Sikh, Taoist, and atheist & humanist), else to its region (Africa, Asia, Latin America), else to cultural traditions, or to commercial holidays once it is mostly for the shops; Christmas and the Ghost Festival show in two (`alsoIn` in `src/lib/festival-calendar/festivals.ts`). New days: four Sikh festivals, five Taoist, three humanist, Orthodox Good Friday and Pentecost, New Year's Day, St. Patrick's Day, Valentine's Day, Halloween, both Thanksgivings, Singles' Day, Black Friday, Cyber Monday, Boxing Day, and Mother's, Father's, Grandma's and Grandpa's Days on their French dates, marked with an asterisk. No emoji is a flag any more, as some browsers show those as letters. A saved pick of an old calendar becomes the new ones its festivals are in (`BEFORE` in `groups.ts`). Tokkae announces it ("more to celebrate in the calendar").
- **#112 Shorter words for every app:** each tile in `launcher.exe` has one plain line, in English and French, that says what the app is without listing what is in it, so a new game or tool doesn't make it out of date. Each app's link preview says the same, and irmahs.dev's own is now "Irma Houver Sing, full-stack software engineer in Paris."
- **#111 Irma in Paris at paris.irmahs.dev:** its tile in `launcher.exe` opens the app at its new, shorter address, and the legal pages, `llms.txt` and the CV's notes give it too. Its repo, its last deploy's date and its screenshot are still found under `irma-in-paris`: `hosted` in `src/lib/apps.ts` takes a subdomain for an app whose address isn't its repo's name.

## 19 December 2026

- **#110 Fourteen weather icons:** the clock window draws the sky Open-Meteo reports instead of three icons for everything: clear, mostly clear, partly cloudy and showers each with a sun by day and a moon by night, and overcast, fog, drizzle, rain, snow and thunderstorms with one icon each. Before, snow, fog and overcast showed the sun behind a cloud, and drizzle had the thunderstorm's lightning. The icons were drawn with Astra, from Irma's brief, on a 24 × 24 grid in the old icons' outline and pastels; fog's mist bars are white and drizzle's dashes blue, inside the outline as the snowflakes are, so both show in Dark Matcha. `Weather` gains a `sky` (`src/lib/weather.ts`), a code it doesn't know shows the overcast cloud, and the icons live in `src/components/weather-icon.tsx`. Tokkae announces it ("the weather in fourteen icons").

## 9 December 2026

- **#109 The launcher is a carousel you can swipe:** `launcher.exe` holds every app side by side on one track, snapped to each, so on a phone it follows your finger and the next app slides in beside the last. The arrows scroll the track (wrapping round), and the counter follows whatever is swiped to. While the track moves, its sides fade, so the apps blend in and out at the edges; once it snaps to an app the fade goes, so the app shown is never faded. Only the app shown can be tabbed to or read out. Screenshots load as they come near, and the ones on either side of the app shown ahead of time, so none slides in empty. This replaces #108's slide-in, which on a phone's connection went unseen: the picture arrived after the slide had ended.

## 8 December 2026

- **#108 The calendar turns a month at a time:** `calendar.ics` shows one month, named between two arrows that go up to 12 months ahead ("January 2027" once the year changes), from today in this month and from the 1st in the others. When a month has more lines than fit, dots under the list turn the page. The Moon's phases are always on, so they leave the calendars to pick and no month is ever empty; the "pick a calendar" and "nothing coming up" hints go. In `launcher.exe`, the next app slides in from the side the arrow points to (none with reduced motion). Tokkae announces both ("the calendar turns the page").

## 7 December 2026

- **#107 Link previews:** pasting irmahs.dev in a chat or a social app now shows a preview: the title "Irma Houver Sing", the description "Irma, a fullstack software engineer based in Paris, and her little corner of the web, with her trusty gecko, Tokkae." and a 1200 × 630 screenshot of the page (Open Graph and Twitter card tags). The page also follows Cute Matcha's December craft rules: every colour in OKLCH, with the new `outline-soft`, `overlay` and `edge-highlight` tokens (a see-through edge round each app's screenshot, and a lit top edge on a dragged window and the account window in Dark Matcha), gradients mixed in OKLCH, `dvh` instead of `vh`, and the theme switch's sun and moon swapping with a blur. The other apps got theirs too: irmahs-labs/tools#28, irmahs-labs/minigames#88, irmahs-labs/realms#21, irmahs-labs/pantry-spinner#53, irmahs-labs/alma-housila#23. Tools' wrench in `launcher.exe` gets a wide open jaw, so it no longer reads as a fork, and the launcher's screenshots of Tools, Mini Games, Realms, What's in my pantry? and Irma in Paris (irmahs-labs/irma-in-paris#26) are fresh ones, after those changes.

## 2 December 2026

- **#106 The privacy policy after every app's audit:** the shared legal pages now match what the apps do, after each one was audited (irmahs-labs/auth#25, irmahs-labs/irma-in-paris#25, irmahs-labs/minigames#82, irmahs-labs/realms#18, irmahs-labs/pantry-spinner#52, irmahs-labs/tools#25). The privacy policy says the apps hold an IP address in memory about a minute for their rate limits; gains an Irma in Paris section ("Near me" sends a position rounded to about 100 m, which goes to Île-de-France Mobilités and the City of Paris, both now among the recipients, and the restaurant photos show no one recognisable without their agreement); says deleting an account doesn't delete what was saved in the apps, and how to have that deleted; says Open-Meteo is asked by the servers, never by the browser; and says "first name and initials" and "sometimes only in the open tab". The cookie policy names sessionStorage, the legal notice SRD 5.1 beside 5.2.1, and the date is 2 December 2026.
- **#105 A compliance check, and what it fixed:** the weather comes from the site's own `/api/weather`, which asks Open-Meteo at most every 10 minutes per city for every visitor together, so a visitor's browser no longer sends its address to Open-Meteo, a service the privacy policy doesn't name. `ask_me.bot` says in its greeting that it is an AI assistant that can be wrong, never states or invents a policy, a price or a promise (it sends visitors to `/privacy`, `/cookies`, `/terms`, `/legal` and privacy@irmahs.dev instead), and stops for the day after 200 answers from everyone together (`MAX_PER_DAY`), with its own message. Its one-minute limit now counts each visitor by the address Cloudflare gives (`CF-Connecting-IP`), as the "online now" count does, instead of `X-Forwarded-For`, which the proxy sets to Cloudflare's own address.

## 30 November 2026

- **#103 New words for Alma, Irma in Paris and Tools:** in `launcher.exe`, Alma reads "A private Paris story" ("Une histoire parisienne privée"), Irma in Paris ends on "restaurant recommendations" ("des restaurants recommandés") instead of where Irma has eaten, and Tools is "Small creative tools that run right in your browser" ("De petits outils créatifs, directement dans le navigateur"). The chat bot describes Irma in Paris the same way, as restaurant recommendations on a map.
- **The Tournament Leaderboard in place of Alsace Arena:** the Alsace Arena tile in `launcher.exe` becomes the Tournament Leaderboard, the app it grew into, at tournament-leaderboard.irmahs.dev (irmahs-labs/tournament-leaderboard) instead of the old Vercel address. It has the app's own logo, a chevron in a hexagon, a fresh screenshot, and its deploy date from the repo's Deploy workflow like the other irmahs.dev apps.

## 23 November 2026

- **A wrench and a hammer for Tools, and a fresh screenshot:** the Tools tile in `launcher.exe` swaps its toolbox for the app's new logo, a wrench and a hammer crossed (irmahs-labs/tools#21), and its screenshot shows Tools as it is now in Dark Matcha, with Anime & Game Food beside the Character Maker and the Album Cover Maker.

- **The smoke test runs in the shared Build job:** the built server is started and checked in `app / Build` from irmahs-labs/workflows (its new `smoke` input), like every other repo's Build, instead of in a "Build and smoke test" job of this repo's own next to a skipped `app / Build`. The checks themselves are the same.

## 19 November 2026

- **Simpler code, nothing new to see:** the festival calendar loses code nothing called (`formatMoment`, `inDays`, `startOfYear`, the Moon's phase lore and its French). The two CV downloads share one `cvDownload` in `src/lib/cv-store.ts` instead of two copies of the same response, and `calendar.ics` hands its toggle straight to the picker instead of passing it through a hook.
- **Dark green for what's picked, a light switch, colours for the socials, a shorter player:** The light/dark pill in the header is a light switch: on is Light Matcha, the sun in the knob on the left of a yellow track; off is Dark Matcha, the moon on the right of a dark track. every choice on the page (EN/FR, Paris/Phnom Penh, calendar/music, the calendars, Playmate) is dark green when picked. In Dark Matcha the choices not picked are light green. In `socials.lnk`, GitHub's tile is purple and LinkedIn's blue. The calendars button in `calendar.ics` no longer lists their emojis. On a phone, `now_playing.mp3` with nothing playing shows Tokkae on a short band instead of a whole square cover.

## 18 November 2026

- **Alma last in the launcher:** Alma moves to the end of `launcher.exe`, after the portfolio.
- **Alma in the launcher:** `launcher.exe` opens on Alma, the private Paris love story at alma-housila.irmahs.dev. Only its two admins get past the sign-in, so its tile has no screenshot and no deploy date (its repo is private, and GitHub won't say); anyone else who opens it sees the account service's "This app is private". An app's `deploys` is optional now, and the page doesn't ask GitHub about one without it.
- **Legal pages in the footer, and fewer requests to others:** the legal notice, privacy policy, terms of use and cookie policy, in English and French, at `/legal`, `/privacy`, `/terms` and `/cookies` (`src/lib/legal.ts`), checked against the CNIL's guidance and French law. Every app's footer links to them, and so does this page's. Spotify's album covers now come through irmahs.dev (`/api/now-playing/cover`), so a visitor's browser never contacts Spotify. `robots.txt`, `sitemap.xml` and `llms.txt` describe the site to search engines and AI agents. The EN/FR pills, the social links and the CV link have accessible names that start with what they show.

## 17 November 2026

- **Only what's coming up, and fresh screenshots:** `calendar.ics` drops the month and lists what's coming up in the calendars picked, from today, festivals and the Moon's phases in date order, as many as fit the player's size (looking three months ahead). The Realms, Mini Games and Tools tiles in `launcher.exe` show those apps as they are now, with their three-colour icons and the Court of Draconia's new crown.
- **The calendar fits the player, the player is ready, and the apps in a new order:** `calendar.ics` is the player's height and lists what falls on the day picked and what's coming up after it, this month and next, only as many as fit. Spotify is asked once as the page opens and the answer is kept while the calendar shows, so switching to `now_playing.mp3` no longer flashes Tokkae on a cream cover; it polls every 15 s only while showing. In Dark Matcha, the language to switch to in `profile.exe` is a panel pill again instead of vanishing into the window. `launcher.exe` goes Irma in Paris, Realms, Mini Games, Tools, the pantry spinner, Alsace Arena, the portfolio.

## 16 November 2026

- **One app at a time:** `launcher.exe` always shows a single app, paged with its arrows; resizing the window makes that one bigger instead of fitting two, four or more.
- **The calendar as a wall calendar, and a launcher that stays put:** `calendar.ics` draws lines between its days, always six weeks so every month is the same size. The calendar and `now_playing.mp3` are now the same height, so switching between them no longer stretches `launcher.exe`, which sometimes showed two apps instead of one.
- **A fresh Mini Games screenshot:** the Mini Games tile in `launcher.exe` shows its new hub, with each game's icon and what's inside it, and no Festival Calendar card now that it lives beside the apps here.
- **The festival calendar beside the apps, Realms and Tools in the launcher:** the slot beside the apps holds the Festival Calendar, moved over from Mini Games (`calendar.ics`: the month's moons and the festivals of the calendars you pick, a day's list, and "add to your calendar", with `/api/festival-calendar/:id/:file` for iPhones). A switch at its top swaps it for `now_playing.mp3`, and both choices are kept in the browser. `launcher.exe` opens on Realms and Tools, the Album Cover Maker leaves (it lives in Tools now), Mini Games has a fresh screenshot, and the window holds up to eight. The tab reads "Home · Irma Houver Sing".

## 12 November 2026

- **#78 A CV in each language, and a chosen language you can see:** `socials.lnk` downloads the French CV (`Irma_Houver_Sing_CV_FR.pdf`) while the page is in French and the English one otherwise, each with its own size. "replace my CV" replaces the one in the page's language: `/api/cv?lang=fr` keeps the French upload as `cv.fr.pdf` beside the English `cv.pdf` in the `cv` volume, and each falls back to its built-in PDF in `cv/`. In `profile.exe` the chosen language is the dark pill in both themes (`strong` on Light Matcha, `raised` on Dark Matcha), no longer the lime of the dark window's body or the green of the KH pill. The title reads "Fullstack Software Engineer" or "Développeuse fullstack", and the studies in French "Master en MIAGE".

## 11 November 2026

- **#77 The new Cute Matcha, with yellow icons:** the page takes the design system's November update. Every icon tile (each app's in `launcher.exe`, GitHub, LinkedIn and the CV in `socials.lnk`) sits on the new yellow accent, `pop`, with its glyph in the dark ink, in both themes. App tiles are `panel` cards with 20px corners, 12px of padding and an 8px screenshot, and the name has an arrow at the end of its row. Dark Matcha is a touch deeper (`#405045` page, `#4b5c51` panels) and secondary text a touch stronger in both themes, so every pair clears 5.4:1. Boxes inside a window (the weather, the photo, the cover, the social rows, the chat field) take the 2px inner radius, every screen icon is drawn at 2px, and the temperature and visitor numbers use tabular figures.

## 31 October 2026

- **English and French:** the site reads in English or French. The header has an EN/FR pill beside the sun/moon toggle, and the EN and FR pills in `profile.exe` are buttons that switch the same choice (KH stays a pill). Every window, the chat's greeting and suggestions, the weather, the dates, the visitor numbers and Tokkae's newest patch notes follow it. The choice is kept in localStorage and in a `lang` cookie on `irmahs.dev`, which the apps read too, so a visitor who picks French here finds Mini Games, Irma in Paris, the pantry spinner and the Album Cover Maker in French as well.

## 28 October 2026

- **#72 The admin check stays inside the server:** the landing page asks the account service who's an admin at `AUTH_INTERNAL_URL` (`http://auth:3001` on the Docker network, set in `compose.yaml`), as Mini Games does, instead of through Cloudflare at auth.irmahs.dev, which turned the server away. Signed in as Irma, `profile.txt` shows the visitor numbers and `socials.lnk` the "replace my CV" pill again.
- **#71 The new CV, no volume slider, and a fresh Irma in Paris screenshot:** the CV to download names the Paris dashboard among the App Hub's apps, and the chat bot knows Irma in Paris and its APIs (IDFM PRIM, Google Places), MapLibre and Garage. `now_playing.mp3` has no volume slider any more, and the Irma in Paris tile shows the app under its own name.
- **#70 Visitor numbers in profile.txt:** signed in, the account pill opens `profile.txt` on top of the desk: your picture, name and email and a sign-out pill. For an admin it also shows who is online now, today's and the last 7 days' visitors as bars, and a world map with the top countries, from Cloudflare's Analytics API (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ZONE_ID`) through the admin-only `/api/visitors`. The footer says how many are on the page, from a heartbeat to `/api/presence` every 30 seconds while the tab is visible: kept in memory only, keyed by a hash of address and browser with a salt that changes daily and is never saved; bots aren't counted and pings are rate-limited.
- **Irma in Paris, not Paris Live:** the first app in `launcher.exe` is called Irma in Paris, its name since its first release, and its tile says "the next train" now that it covers every metro, RER and Transilien line.
- **#67 Paris Live first in the apps:** `launcher.exe` opens on Paris Live (irma-in-paris.irmahs.dev): the weather, the next metro, Vélib' and line status, and the restaurants Irma has eaten at, with photos. Its tile has the app's metro train icon on matcha and a Dark Matcha screenshot of its Météo screen, and the apps window now holds six, its most. Tokkae announces it. Its tile's "Updated" date comes from irma-in-paris's Deploy workflow.
- **#68 When each app was last deployed:** every tile in `launcher.exe` shows "Updated" and the date of the app's last successful deploy on GitHub (its Deploy workflow, or Vercel's Production deployments for Alsace Arena) on a pill across from its icon. `/api/app-deploys` asks GitHub and keeps the answer for 15 minutes.

## 26 October 2026

- **#66 The updated CV:** the CV to download names OpenRouter instead of GPT-4o for the chat bot.

## 24 October 2026

- **#65 Replace the CV from the page:** signed in as an admin (whoever may open Alma Housila, as for Mini Games), Irma sees a "replace my CV" pill in `socials.lnk` and uploads a new PDF without a pull request. `PUT /api/cv` takes only a PDF under 10 MB, only from this site's own page, and keeps it in the `cv` Docker volume across deploys; the window shows its real size. Until one is uploaded, the built-in CV (moved from `public/cv/` to `cv/`) is served.
- **#64 The chat bot asks OpenRouter's Auto Router:** `ask_me.bot` calls `openrouter/auto` instead of `openai/gpt-4o`, so OpenRouter picks a model for each question. `OPENROUTER_MODEL` still overrides it, and the master CV names the Auto Router.

## 22 October 2026

- **#62 A general description for Mini Games:** its tile reads "Little browser games to play alone or with friends" instead of naming only the Wheel of Fortune.
- **#63 launcher.exe, ask_me.bot, a hover on the arrows, and paris.local again:** the apps window is `launcher.exe`, the chat is `ask_me.bot`, its ← → buttons turn a deeper matcha (`accent-soft`) on hover in both themes, and the clock is `paris.local` or `phnom_penh.local` again.
- **#61 Dark screenshots, and the Mini Games hub:** the apps window shows Mini Games, the Album Cover Maker and the pantry spinner in Dark Matcha, and the Mini Games tile is its hub, with its three games, instead of the Wheel of Fortune.
- **#58 Real file extensions, and fresh app screenshots:** every window's name is a file with an extension that exists: the chat is `ask_me.exe` and the clock is `paris.ics` or `phnom_penh.ics` (the rest already were). The apps window shows new screenshots of Mini Games, the Album Cover Maker and the pantry spinner, each with the apps' shared header, sun/moon toggle and sign-in pill.
- **#60 A footer:** the page ends with the gecko icon and "Landing Page by Irma HS" on a small pill, as the apps end with their own name by Irma HS. On a phone it sits clear of the chat button.
- **#59 The updated CV:** the CV to download names the chat bot, the multiplayer games and the private sites among the App Hub's apps, Vite, Hono and OpenRouter in its stack, and LLM Integration among the concepts.

## 21 October 2026

- **#57 The apps' header, and dark mode:** the page opens with the same header as the apps: the gecko icon, irmahs.dev by Irma HS, the playmate switch and city toggle in the middle, and the sun/moon toggle and the sign-in pill at the end. Dark Matcha joins Light Matcha, following the device until a visitor picks one with the toggle; the choice is set before the first paint. The sign-in button takes the apps' pill style.
- **#56 The updated Cute Matcha:** the page takes the design system's new Light Matcha values: a softer matcha (`#d4dd9c`) and sprout (`#afc584`), warm off-white controls (`#fffdf0`), a beige tile hover (`#e8e1bd`) and near-black hard shadows. The chosen city, the playmate switch when on and the current language pill turn the new `selected` matcha with dark text. Body text is Nunito Sans instead of Nunito, and secondary lines straight on a lime window (the sun times, the role, the player's artist) are dark, as all text on the accent is.
- **#55 The chat bot answers from my master CV:** every achievement, project, volunteering role and skill from my master CV, without my phone number, the private app's name, the interview-only story about a technical disagreement, or my server's security setup. It calls my roles Software Engineer (Euro Informations, La Banque Postale) and Test Automation Engineer (Sogeti), and gives the French titles only when asked.
- **#54 The chat bot gives my email and knows what I'm looking for:** visitors who want to get in touch are given my email (never my phone number), and the bot points to it when it doesn't know an answer. It also knows the kind of role I'm looking for, and that Tokkae the gecko stands for Cambodia and Coq the rooster for my French identity. It can tell my story too: growing up between Cambodia and France, how I came to code, and my values and interests, from my portfolio's About page. It answers with a short version first (for example, who I am, my main skills and that I want front-end or full-stack roles) and goes into detail only when asked. The suggested questions are now "Who is Irma?", "What has she built?" and "How can I contact her?".

## 20 October 2026

- **#53 @types/node stays on Node 22:** Dependabot no longer proposes a new major of `@types/node` on its own; the types move with the Node version the site runs on.
- **#52 Ask about me, a chat bot:** a chat button in the bottom-right corner opens `ask_me.chat`, where visitors ask about Irma's work, studies, skills and apps. `POST /api/chat` checks the conversation, allows each visitor 8 questions a minute and asks OpenRouter (`openai/gpt-4o`) with a profile built from the CV, the apps and the socials. The key stays on the server as `OPENROUTER_API_KEY`, a new repository secret that the deploy writes to `.env`.
- **#48 CodeQL and Dependabot:** CodeQL code scanning from irmahs-labs/workflows checks the code and the workflows on each pull request and every week, with findings in the Security tab. Dependabot opens monthly pull requests for npm packages and GitHub Actions, minor and patch updates grouped.
- **#47 CI from the shared irmahs-labs workflow:** Lint and format, Type-check, Tests and Docker build now come from irmahs-labs/workflows, shared with every other repo, and show as `app / …` on a pull request. The Build and smoke test job stays this repo's own.
- **#46 One CI job per check:** CI's single "checks" job becomes Lint and format, Type-check, Tests, Build and smoke test, and Docker build, so each pull request lists every check with its own result. The steps are the same, and the jobs run side by side. A last job keeps the name `checks`, which the branch rules require, and passes only when all the others did.

## 19 October 2026

- **#45 Coq instead of the cube, and Mini Games first:**
  - Tokkae's playmate is now Coq, its friend from the Tokkae design system: a pixel French rooster in white, blue and red. Its frames are copied from the system's sheets, and it struts while it moves, pecks at seeds at a picnic (in place of the cube's bowl), crows when Tokkae says hello, hops while they trade hearts, and otherwise stands about blinking. As the system asks, it stands on Tokkae's right, two pixels off (on its left only at the screen's edge), and faces Tokkae whenever they play, even circling it during a nap; only when it runs from Tokkae in tag does it face the way it runs.
  - The apps are in a new order: Mini Games, Album Cover Maker, the pantry spinner, then Alsace Arena and the portfolio.

## 17 October 2026

- **#44 Mini Games in the apps, and #43 onto `main`:**
  - Mini Games (minigames.irmahs.dev) joins the apps after the pantry spinner, with a screenshot of the Wheel of Fortune and its die icon on lime, making five.
  - #43 was merged into `feat/playmate` seconds after #42 had merged that branch into `main`, so its songs and colours never reached `main`. Its commits come across here as they were, with the 44px tap area for the player's round buttons (previous and next now do something, so phones need a real target).

## 16 October 2026

- **#43 Tokkae's ten songs, and the updated Cute Matcha and Tokkae colours:**
  - While Spotify is quiet, previous and next in the player step through Tokkae's songs, in this order: plain singing, then with joy (a little sun), happiness (a rainbow), love (hearts), heartbreak (a heart breaking), anger (a thunderstorm with lightning), rage (little flames), depression (dark clouds), sadness (tears) and peace (flowers drifting down). Each song shows as a track: its title says how Tokkae sings ("Sings with joy"), and the artist is Tokkae. Each song is sing's eight frames with its own props, drawn in Tokkae's colours.
  - Tokkae takes its new colours from the Tokkae design system: terracotta cheeks, danger red for hearts and marks, and the bug and mic in its eye colour.
  - The page's colours are Cute Matcha's role tokens, with the page's own names as aliases. Window titles are set in `on-strong`, hovered tiles and links fill with `raised-hover`, the window buttons are moss, gold and danger, and reading text (app descriptions, profile lines, the patch notes, social handles) is set in Nunito.

## 14 October 2026

- **#41 Give the pantry app its slot machine icon and a fresh screenshot:** the pantry app's badge becomes a line drawing of its own logo, a little slot machine with its lever, on lime, instead of the icon left over from Sleepy Spinner. Its screenshot is retaken from the app's current Cute Matcha design, as `pantry-spinner.jpg`.

## 12 October 2026

- **#40 Apps in a new tab and a new order, a walk between Tokkae's activities, and the design system's fleur-de-lys:**
  - Every app opens in a new tab, in the order Album Cover Maker, the pantry spinner, Alsace Arena, Portfolio.
  - Tokkae walks about for 6 to 12 seconds between everything it does on its own, instead of going straight from one thing to the next, so it does something new about every ten seconds rather than six times as often.
  - The Paris button uses Cute Matcha's own fleur-de-lys motif instead of a drawing of our own.
- **#39 Make my_apps end level with the socials window:** on desktop the apps window grows to the bottom of the side column, so it lines up with the socials window under the player (505px tall instead of 480px at 1440 × 900). It can still be resized larger, and tablets and phones are unchanged.
- **#37 Give my_apps and socials a file suffix, and update the CV:** the two windows are titled `my_apps.app` and `socials.lnk`, like the others (`paris.local`, `profile.exe`, `now_playing.mp3`, `patch_notes.txt`), and the CV to download is replaced with the latest version.
- **#36 Move GitHub and LinkedIn to a socials window, with a CV to download:**
  - A socials window under the player has GitHub and LinkedIn, each opening in a new tab, and Irma's CV to download (`public/cv/Irma_Houver_Sing_CV.pdf`).
  - GitHub and LinkedIn leave the apps, which are now the pantry spinner, the Album Cover Maker, Alsace Arena and the portfolio. GitHub's unused screenshot is deleted.
  - The profile window loses its two icon links, so each link is on the page once.

## 11 October 2026

- **#35 Add a button to hide the theme colours:** with theme variations on, a chevron next to the switch tucks away the swatches, the variation's name and the Flaticon credit, keeping the variation on. The choice is remembered like the theme. On phones the switch and the chevron sit together on the right of the panel.
- **#34 Keep the patch notes popup its own width on phones:** on screens 600px wide or less the patch notes were squeezed to Tokkae's 63px width, since the phone rule stretching every window to full width caught them too. Only the desk's windows go full width now, so the notes pop up at their usual 290px.
- **#33 Add the Album Cover Maker to the apps, and a test suite:**
  - The Album Cover Maker (album-cover-maker.irmahs.dev) joins the apps with a screenshot and a record icon, making six, one full page at the biggest size.
  - Adds Vitest and React Testing Library, set up as in Next.js's Vitest guide. `npm test` covers the data, the sky maths, weather and Spotify, the now-playing route, Tokkae and its buddy, and the apps window, theme picker, player and windows. CI runs it on every pull request.

## 10 October 2026

- **#32 Make the theme animal Tokkae's buddy instead of a cursor follower:**
  - The theme variations' animal no longer follows the cursor. It roams the lower half of the screen and plays with Tokkae instead, each game equally likely: trading hearts, a picnic (the animal at a pet bowl, Tokkae catching bugs), ten seconds of tag with either one as "it", or a nap together with the animal circling the sleeping Tokkae.
  - Turning the variations on puts a "!" over Tokkae and it runs to say hello. Turning them off makes it cry for two seconds.
  - The animal is only moved and turned; its picture is never changed. It now shows on phones too.
  - Tokkae's singing and crying lose their mouth, to match its sprite.

## 9 October 2026

- **#31 Have Tokkae sing at a mic stand when nothing is playing:** the random emotes in the empty player are replaced by one new animation, Tokkae holding a mic stand and singing, with blue and red notes floating up. It loops until music plays.
- **#30 Show Tokkae in the music player when nothing is playing:** instead of the record, the cover shows Tokkae doing a random calm emote (bug hunting, hopping, napping, typing, waving and more), a new one every eight seconds, on cream so its green stands out. With reduced motion it holds one frame.
- **#29 Point the pantry card at pantry-spinner.irmahs.dev under its new name:** the meal planner card is now called What's in my pantry? and links to pantry-spinner.irmahs.dev, the name its DNS records use.

## 8 October 2026

- **#28 Put the player back to its own size:** the player is no longer stretched to the height of the profile and apps windows together, which made it too big. Its cover is square again.
- **#27 An apps window that shows 1, 2, 4 or 6 apps, with screenshots:**
  - Only the apps window resizes now. The others can still be dragged, and the window you press comes to the front.
  - The apps window opens on one app and shows 2, 4 or 6 at once as it's resized, as many as fit at 380 × 240 px each, paging by that many.
  - Each app shows a screenshot with its icon in the corner. LinkedIn keeps its icon alone, since it only shows visitors a sign-in wall.
  - The player is as tall as the profile and apps windows together, its cover filling the room over a blurred copy (undone in #28).

## 6 October 2026

- **#26 Have Tokkae chase the cursor only when angry, for ten seconds:** Tokkae no longer follows a moving cursor. It only chases you once clicked, or picked up and dropped, and stays angry for ten seconds before getting sleepy.

## 5 October 2026

- **#25 Draggable windows, Tokkae's moods, and a README and changelog:**
  - Windows can be dragged by their title bar on desktop and tablet. The dragged window comes to the front, and its title bar can't leave the screen.
  - The sun and moon scale with the screen.
  - The theme panel is just its label and switch. Its swatches, the variation's name and the Flaticon credit (moved from the footer) float below it when it's on.
  - Sign in and surprise me sit side by side top right.
  - The socials window is replaced by GitHub and LinkedIn icon links in the profile window.
  - Tokkae moves to the brand canvas's 12 × 13 sprite, with the canvas's own animations: bug hunt with its tongue, a nap lying down, typing at a PC, waving.
  - Clicking Tokkae, or picking it up and dropping it, makes it angry: it chases you for five seconds, then gets sleepy and goes back to its routine.
  - Adds this changelog and a README.
- **#24 Have Tokkae introduce itself in the patch notes:** the release notes now open with "hi, i'm tokkae!".
- **#23 Resizable windows from the canvas, and Tokkae the pixel gecko:**
  - The page becomes a desktop of windows matching the landing page canvas: a shared title bar, resizable from the corner, weather and profile side by side over the apps.
  - The apps window shows one app at a time, the player gets a big album cover, and a socials window is added.
  - Tokkae arrives on every visit to announce the latest changes, then wanders, eats bugs, naps, types, jumps onto windows and chases the cursor.
- **#22 Call it "Theme variations" and leave Cute Matcha unnamed:**
  - The theme panel is renamed.
  - The default theme's name no longer shows.
  - Hovering an app in the default theme no longer bursts boba pearls.
- **#21 Opt-in colour themes, Cute Matcha by default, and a Tokkae tab icon:**
  - Theme variations get an on/off switch, off by default, and the page opens on Cute Matcha's own palette.
  - The intro's flower, name, title and speech bubble are gone.
  - App descriptions show at every tile size.
  - Lorem Ipsum is removed, and the meal planner becomes Sleepy Spinner.
  - The pixel Tokkae head becomes the tab icon.
- **#20 Pull before making changes:** CLAUDE.md asks to start every change from the latest `origin/main`.
- **#19 Tint the selected app tile with the theme's colour:** a hovered or focused tile fills with a light wash of the theme's colour.

## 4 October 2026

- **#18 Fill the window on desktop and tablet; no animal on phones:**
  - On desktop and tablet the page is exactly the window's height, with tiles that adapt to the room they get.
  - The cursor animal is hidden on phones.
- **#17 Keep the Next.js agent rules in CLAUDE.md:** commits the block `next dev` writes into CLAUDE.md, so the working tree stays clean.
- **#16 Point the meal planner card at sleepy-spinner.irmahs.dev:** the app moved from Vercel to the irmahs.dev server, where it shares the sign-in session.

## 3 October 2026

- **#15 Add a Google sign-in button above "surprise me":**
  - The page becomes the first site on the IrmaHS Labs account service.
  - The button shows "sign in", or your picture and first name once you're signed in.
- **#14 Run workflows on Node 24 actions and a pinned Ubuntu:** moves the GitHub Actions to `checkout` and `setup-node` v7, and pins the runner to `ubuntu-24.04`.
- **#13 Hand Caddy over to the shared proxy repo:** Caddy moves to irmahs-labs/proxy so other apps can live on irmahs.dev subdomains. The app joins the shared `proxy` network.
- **#12 Remove the Spotify player and fix background patterns:**
  - The player goes back to showing what's playing, without sound.
  - Background patterns, which never rendered, now fill the screen, and they show as light lines at night.
- **#11 Start the Spotify player on the visitor's first interaction:** the embed starts on the visitor's first tap, click or key press (since removed in #12).
- **#10 Play my current Spotify track with the embed player:**
  - The now-playing window shows Spotify's player for the current track (since removed in #12).
  - The API also returns the track's URI.
- **#9 Match the phone layout to the mobile design:**
  - City and surprise share the top row, and the theme panel spans the width.
  - The clock, apps and player are compact.
- **#8 Keep only the cursor-following animal:** removes the animals that kept crossing the screen. One animal follows the cursor and wanders when it leaves.
- **#7 Rewrite the site as a Next.js + TypeScript app:**
  - The static site is ported to the Next.js 16 App Router with strict TypeScript, with the same look and behaviour.
  - The Spotify API becomes a route handler instead of a separate container.
- **#6 Add CI checks on pull requests to main:** lint and format, a smoke test of the API, and validation of the compose file and Caddy config.
- **#5 Write the server .env from GitHub secrets on deploy:** the deploy writes the Spotify credentials from repository secrets, sent over SSH stdin.

## 2 October 2026

- **#4 Show live Spotify "now playing" in the music player:**
  - A small server keeps the Spotify credentials and exposes `/api/now-playing`.
  - The player polls it, fills in progress between polls, and shows an empty state when nothing plays.
- **#3 Build interactive portfolio site with themed scenery and apps:** the first version of the desktop:
  - twelve colour themes
  - Paris and Phnom Penh clocks with weather
  - a sky that follows the time of day
  - app tiles and a music player
  - the boba surprise
- **#2 Add Claude Code hook running Ultracite:**
  - A Claude Code hook formats and lints every file it edits with Ultracite (oxlint, oxfmt, anti-slop).
  - CLAUDE.md gets the branch naming rule.
- **#1 Add Claude Code hook running Ultracite:** the first attempt at #2, from a generated branch name.
