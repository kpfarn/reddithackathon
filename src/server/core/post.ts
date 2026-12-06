import { context, reddit } from '@devvit/web/server';
import { getDayKey, getPuzzleNumber } from '../../shared/game';

export const createPost = async (dayKey = getDayKey()) => {
  const puzzleNumber = getPuzzleNumber(dayKey);
  return await reddit.submitCustomPost({
    subredditName: context.subredditName,
    title: `Mother Tongue #${puzzleNumber} — carry the word home`,
    entry: 'default',
    postData: { dayKey },
    textFallback: {
      text: `Mother Tongue #${puzzleNumber}: three words, one shared atlas. Bank the cargo or carry it into the boss. Tap to play.`,
    },
  });
};
