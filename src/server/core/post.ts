import { context, reddit } from '@devvit/web/server';
import { getDayKey, getPuzzleNumber } from '../../shared/game';

export const createPost = async (dayKey = getDayKey()) => {
  const puzzleNumber = getPuzzleNumber(dayKey);
  return await reddit.submitCustomPost({
    subredditName: context.subredditName,
    title: `Mother Tongue #${puzzleNumber} — deliver the words`,
    entry: 'default',
    postData: { dayKey },
    textFallback: {
      text: `Mother Tongue #${puzzleNumber}: two words, six layovers, one shared atlas. Load crates on every right answer, choose when to deliver, and collect two cultural items. Tap to play.`,
    },
  });
};
