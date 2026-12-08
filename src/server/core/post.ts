import { context, reddit } from '@devvit/web/server';
import { getDayKey, getPuzzleNumber } from '../../shared/game';
import { ensureScoreThread } from './scoreThread';

export const createPost = async (dayKey = getDayKey()) => {
  const puzzleNumber = getPuzzleNumber(dayKey);
  const post = await reddit.submitCustomPost({
    subredditName: context.subredditName,
    title: `Mother Tongue #${puzzleNumber} — deliver the words`,
    entry: 'default',
    postData: { dayKey },
    textFallback: {
      text: `Mother Tongue #${puzzleNumber}: two words, six layovers, one shared atlas. Load crates on every right answer, choose when to deliver, and collect two cultural items. Tap to play.`,
    },
  });

  try {
    await ensureScoreThread(post.id);
  } catch (scoreThreadError) {
    console.error('Mother Tongue score thread creation failed', scoreThreadError);
  }

  return post;
};
