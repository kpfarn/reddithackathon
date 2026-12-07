# Mother Tongue

A daily word game for Reddit, built with Devvit Web.

## How to play

Three borrowed words. Guess each one’s route back to English: source language,
old meaning, home country.

- **Cargo is your score.** Correct answers multiply it, wrong answers shrink
  it, and it never drops below 25.
- **Bank or carry.** After words 1 and 2, bank to keep your cargo or carry it
  into the next word for a bigger finish.
- **Word 3 is the boss.** Bigger swings, no bank. Sunday is the grand boss.
- **The atlas is shared.** Every home guess fills a thread, right or wrong. The
  daily target country pays +25%.

Normal scoring is ×1.5 for a correct checkpoint and ×0.7 for a wrong one. A
run is three words, nine guesses, about a minute.

## Why it works

- One puzzle a day, the same for everyone in the subreddit.
- One real decision per run: bank the cargo or carry it.
- The shared atlas and daily leaderboard give people a reason to come back.
- 63 words, 34 countries, and 47 language threads, with no content pipeline
  required.

## Try it (judge quick start)

```bash
npm install
npm run dev        # playtest on the development subreddit
```

Open the daily post and tap **Play today’s 3 words**. The first-run rules sheet
can be reopened from the header. Try both **Bank** and **Carry** paths on
separate days or after the reset menu action. Finish all three words to see the
cargo result, daily leaderboard, route review, and atlas progress.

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
- `src/client/components/CargoJourney.tsx` — the animated map: a suitcase
  travels from an island through three checkpoints to English.
- `src/client/components/HowToPlay.tsx` — first-run visual rules sheet.
- `src/client/components/WordCard.tsx` — the 3-checkpoint word card.
- `src/client/components/BankCarryCard.tsx` — the bank/carry decision.
- `src/client/components/CommunityTarget.tsx` — the shared daily target panel.
- `src/client/components/Atlas.tsx` — the persistent atlas and progress.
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
pair (for example `in-sanskrit` or `in-hindi`). A home guess writes that thread
into the community atlas hash, whether the guess was right or wrong. The atlas is
idempotent: the same thread never counts twice.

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
