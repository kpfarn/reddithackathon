# Mother Tongue

A daily word-courier game for Reddit, built with Devvit Web.

Three borrowed words arrive each day. You carry each one home across three
customs checkpoints:

1. **Origin** — which language did English borrow it from?
2. **Meaning** — what did it literally mean before it became modern English?
3. **Home** — which country sits at the heart of the word’s route?

Every correct checkpoint grows your **cargo**. Every wrong one shrinks it,
reveals the route, and still teaches the community where the word came from.
After each word you make the decision that matters:

- **Bank** — lock the cargo into your daily total and reset to 100.
- **Carry** — risk the whole pool on the next word.

The third word is the **boss**: bigger cargo swings, and no bank button. The
daily leaderboard ranks total cargo, not correct answers.

Every word’s “home” adds a language thread to a **shared community atlas**. The
atlas is persistent: it survives across days and posts, and every country fills
at its own pace. India has four language threads, China three, Japan one. A
country with many languages only fills part of the way after one discovery.

## The daily target

Each day one unfinished country from the day’s words becomes the **community
target**, preferring a country that is one thread away from completion. Correct
home answers there earn **+25% of your cargo**. If the subreddit fills the
target’s threads before midnight, everyone earns a rare stamp. Multilingual
countries still take several discoveries to complete, so India and China become
multi-day community projects.

## Why it fits the Daily Games brief

- **Daily loop** — three words, nine checkpoints, two bank/carry decisions, one
  boss, one streak.
- **Delightful tension** — the cargo meter makes every checkpoint matter; the
  bank/carry decision is the hook.
- **Reddit-y** — the atlas is owned by the subreddit, discovered by its members,
  with usernames in the recent-discoveries feed, a daily cargo leaderboard, and a
  shared target country.
- **Daily content** — the puzzle is deterministic from the UTC date, so every
  player in the community gets the same route without a content pipeline.
- **Bite-sized** — a full run takes about a minute; the word card is readable at
  feed width.
- **Replayable** — the content bank is 64 words across 34 countries and 47
  language threads, with a deterministic option generator that is ready to grow.

## How the game works

- `src/shared/content.ts` — the content bank: words, languages, countries,
  literals, notes, and the language-thread graph.
- `src/shared/game.ts` — daily selection, option generation, cargo multipliers,
  boss flags, atlas progress, share text.
- `src/server/core/storage.ts` — Redis-backed day state, cargo, streaks,
  leaderboard, and the persistent atlas.
- `src/server/core/target.ts` — the daily community target country.
- `src/server/routes/api.ts` — init / guess / decide / finish / atlas / teaser.
- `src/client/game.tsx` — the expanded courier run.
- `src/client/splash.tsx` — the inline feed card.
- `src/client/components/WordCard.tsx` — the 3-checkpoint word card.
- `src/client/components/BankCarryCard.tsx` — the bank/carry decision.
- `src/client/components/Atlas.tsx` — the persistent atlas, target, and progress.
- `src/client/components/Results.tsx` — cargo total, target result, review,
  leaderboard.

### Cargo math

- Normal checkpoint: correct ×1.5, wrong ×0.7.
- Boss checkpoint: correct ×1.75, wrong ×0.5.
- Sunday grand boss: correct ×2.0, wrong ×0.5.
- Cargo floor: 25. Cargo starts at 100 each word after a bank.
- Target bonus: +25% of the cargo you held when you made the correct home guess.

### Atlas model

Each country has one or more **language threads**. A thread is a country-language
pair (for example `in-sanskrit` or `in-hindi`). Reaching a word’s home writes
that thread into the community atlas hash. The atlas is idempotent: the same
thread never counts twice.

This is why India can sit at 2/4 while Japan is 1/1. It also means the atlas
grows every day, even when a player misses the home checkpoint — the community
still learns where the word came from. Only the cargo depends on being right.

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
- Redis keys use the `mt2:` namespace. Older `mt:` playtest state is ignored, so
  a stale “already played today” state will not block the new build.

## Notes and next steps

- Etymologies are short and simplified. Disputed cases should be labelled in
  the note rather than presented as certain.
- The bank is intentionally small for the first build; add words to
  `src/shared/content.ts` and the atlas, options, and daily rotation update
  automatically.
- Possible next steps: comment-result integration, flair for rare stamps,
  archive browsing, sound design, and a community-submitted word queue.
