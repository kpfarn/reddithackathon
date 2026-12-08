# Mother Tongue

A daily word game for Reddit, built with Devvit Web.

## How to play

Two borrowed words. Guess each one’s route back to English: source language,
old meaning, home country.

- **Right layover:** +1 crate.
- **Missed layover:** −1 crate, never below 0.
- **Delivery target:** a correct home answer in the target country loads +1
  bonus crate. The target stays sealed until the home layover so it cannot
  spoil the language.
- **After delivery 1:** **Deliver** locks your crates in. **Fly on**
  doubles the next delivery’s swings, pays +1 for a perfect flight, and risks
  1 banked crate if that delivery is not perfect.
- **Perfect word route:** get all three layovers right to deliver that country’s
  cultural item.
- **Collection:** delivered items are saved to a persistent stampbook by
  country. Open the atlas to see your collection on a world map, and optionally
  wear a community flair that shows your collection count. At 34/34 it becomes a
  Cartographer flair.
- **Shared atlas:** every home guess fills a thread, right or wrong.

A run is two deliveries, six layovers, about a minute. The final crate count
is your score.

## Why it works

- One puzzle a day, the same for everyone in the subreddit.
- One clear loop: each layover either loads or loses a crate.
- One clear decision: deliver to lock crates, or fly on for double stakes,
  a perfect-flight bonus, and a banked-crate risk.
- The shared atlas, daily leaderboard, persistent collection, optional collection
  flair, and daily-thread comments give people reasons to come back.
- The daily post opens with one stickied app score thread. Player results are
  replies under it, posted as the player after they confirm.
- 365 words, 34 countries, and 56 language threads, with no content pipeline
  required.
- A persistent cultural-item collection gives players a reason to return after
  the daily run.
- The inline feed card ships only the small display helpers, not the 365-word
  bank, so first paint stays quick.

## Try it (judge quick start)

```bash
npm install
npm run dev        # playtest on the development subreddit
npm run test:unit  # crate math, risk, and the 365-word bank
```

Open the daily post and tap **Pilot today’s two dropoffs**. The rules sheet is
available from the header. Every right answer loads a crate; every miss loses
one. Finish both deliveries to see the crate result, delivered items, daily
leaderboard, route review, and atlas progress. You can also post your result
into the daily thread so the next player has something to react to.

## How the game works

- `src/shared/content.ts` — the content graph: countries, language threads, and
  the combined word bank.
- `src/shared/baseWords.ts` — the original 63-word core bank.
- `src/shared/extraWords.ts` — the 302-word expansion, generated from short
  source notes.
- `src/shared/game.ts` — daily selection, option generation, atlas progress,
  share text.
- `src/shared/ui.ts` — tiny display helpers shared by the server and both
  client bundles.
- `src/shared/regions.ts` — region type and display order.
- `src/shared/crates.ts` — crate math and the fly-on risk calculation.
- `src/shared/culture.ts` — one small cultural item per country, revealed when a
  word’s route is perfected.
- `src/server/core/storage.ts` — Redis-backed day state, crates, streaks,
  leaderboard, persistent atlas, cultural-item collection, daily-thread comment
  flags, score-thread parent mapping, and lightweight starts / deliver / fly-on /
  perfect-flight counters.
- `src/server/core/post.ts` — the daily post text and fallback.
- `src/server/core/scoreThread.ts` — one stickied app score thread per post;
  player scores are replies under it.
- `src/server/core/target.ts` — the daily delivery target country.
- `src/server/routes/api.ts` — init / guess / decide / finish / comment / flair /
  atlas / teaser.
- `src/client/game.tsx` — the expanded courier run.
- `src/client/splash.tsx` — the inline feed card.
- `src/client/components/CargoJourney.tsx` — the animated paper-plane map carrying
  crates through three layovers to English.
- `src/client/components/HowToPlay.tsx` — visual rules sheet, available from the header.
- `src/client/components/FlightHud.tsx` — live plane, crate, and layover progress.
- `src/client/components/DeliveryDecision.tsx` — deliver-or-fly choice.
- `src/client/components/WordCard.tsx` — the delivery card with three layovers.
- `src/client/components/CommunityTarget.tsx` — the shared delivery target.
- `src/client/components/Atlas.tsx` — the persistent atlas, progress, personal
  collection map, and opt-in collection flair action.
- `public/world-map.svg` — low-resolution Wikimedia Commons basemap for the
  collection map; country overlay paths are generated in
  `src/client/components/worldPaths.ts`.
- `src/client/components/Results.tsx` — crate total, route review, delivered
  stamps, target, leaderboard, share, and confirmed user-only daily-thread score.

### Crate math

- Start with 0 crates.
- Correct layover: +1 crate (+2 when flying on).
- Missed layover: −1 crate (−2 when flying on), floor 0.
- Target-country home answer: +1 bonus crate.
- After delivery 1: deliver locks the working crates in; fly on keeps
  them, doubles the next delivery, pays +1 for a perfect flight, and risks 1
  banked crate if the flown delivery is not perfect.
- Final score: banked crates + carried crates.
- Perfect word route: the country’s cultural item is delivered.

### Cultural items

Each word carries one small cultural item from its home country. The item is
delivered only when all three layovers for that word are correct — a perfect run
delivers both items, and a missed layover leaves that word’s item behind. The
delivered item is also stamped into your persistent collection.

The items are everyday celebrations: food, sport, craft, music, and objects.
They are not sacred or ceremonial. See `src/shared/culture.ts`. The atlas shows
a collection map: collected countries show their item stamp, waiting countries
show a small marker.

### Atlas model

Each country has one or more **language threads**. A thread is a country-language
pair (for example `in-sanskrit` or `in-hindi`). A home guess writes that thread
into the community atlas hash, whether the guess was right or wrong. The atlas is
idempotent: the same thread never counts twice.

This is why India can sit at 2/4 while Japan is 1/1. It also means the atlas
grows every day, even when a player misses the home layover — the community still
learns where the word came from. Only the crate score depends on being right.

## Commands

```bash
npm install
npm run dev        # playtest on your development subreddit
npm run test:types # tsc --build
npm run lint
npm run build
npm run deploy     # typecheck + lint + devvit upload
```

Node 24 is required (see `.nvmrc`).

## Moderator setup

- Install the app. The install trigger creates the first daily post.
- A cron task creates the daily post at **00:00 UTC** and guards against
  duplicates.
- The subreddit menu action **Post today's Mother Tongue** creates or opens
  today’s post.
- The subreddit menu action **Reset my Mother Tongue run** clears your own
  progress for today, for playtesting. It does not clear the community atlas.
- Old posts keep their own puzzle day and leaderboard; the atlas is shared
  across all of them.
- Redis keys use the `mt5:` namespace. Older `mt:`, `mt2:`, `mt3:`, and `mt4:` playtest state is ignored, so
  a stale “already played today” state will not block the new build.

## Notes and next steps

- Etymologies are short and simplified. Disputed cases should be labelled in
  the note rather than presented as certain.
- The bank is 365 words across 34 countries and 56 language threads. Add words
  to `src/shared/baseWords.ts` or `src/shared/extraWords.ts` and the atlas,
  options, and daily rotation update automatically.
- Possible next steps: archive browsing, sound design, and a community-submitted
  word queue.
