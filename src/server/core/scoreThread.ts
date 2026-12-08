import { reddit } from '@devvit/web/server';
import type { T1, T3 } from '@devvit/shared-types/tid.js';
import { getScoreThreadId, setScoreThreadId } from './storage';

export const SCORE_THREAD_PROMPT =
  'Mother Tongue score thread. Finish today’s route, then use **Add to daily thread** on your result card to reply with your score. Scores are posted as you.';

/**
 * One app-authored, stickied comment per post. Player score comments are
 * replies under this parent, never top-level comments or app-authored scores.
 */
export const ensureScoreThread = async (postId: T3): Promise<T1> => {
  const existing = await getScoreThreadId(postId);
  if (existing) return existing;

  const comment = await reddit.submitComment({
    id: postId,
    text: SCORE_THREAD_PROMPT,
    runAs: 'APP',
  });
  await setScoreThreadId(postId, comment.id);

  try {
    await comment.distinguish(true);
  } catch (distinguishError) {
    console.error(
      'Mother Tongue score thread stickying failed',
      distinguishError
    );
  }

  return comment.id;
};
