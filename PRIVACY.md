# Mother Tongue privacy notes

Mother Tongue runs entirely on Reddit's Developer Platform (Devvit).

## What is stored

- Reddit user ID and username, used to keep your daily progress, streak, and
  leaderboard position.
- Your answers for the current daily puzzle, your cargo, whether you banked or
  carried, and whether you have finished.
- The language threads your community has discovered, stored as a shared atlas.
- A record of which Reddit user IDs have finished a route at least once, used
  to count unique players, plus a running total of correct steps.

## Where it is stored

All data is stored in Reddit-hosted Redis for the subreddit where the app is
installed. Nothing is sent to an external server, and the app makes no external
HTTP requests.

Daily player state and leaderboard keys expire after 30 days. The community
atlas and aggregate counters persist so the map can keep growing.

## What is shown publicly

- Your username on the daily leaderboard after you finish.
- Your username in the recent-discoveries feed when a language thread is added
  to the community atlas.

## Contact

For data questions or removal requests, contact the moderators of the subreddit
where the app is installed.
