import { context, reddit } from '@devvit/web/server';
import { getDayKey, getPuzzleNumber } from '../../shared/game';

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
    await reddit.submitComment({
      id: post.id,
      text: `Mother Tongue #${puzzleNumber} is live. Two words, six layovers, one shared atlas. The delivery target stays sealed until the home layover. Deliver your route and post your result below.`,
      runAs: 'APP',
    });
  } catch (commentError) {
    console.error(
      'Mother Tongue daily discussion comment failed',
      commentError
    );
  }

  return post;
};
