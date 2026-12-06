import { redis } from '@devvit/web/server';
import { getDayKey } from '../../shared/game';
import { createPost } from './post';

export const ensureDailyPost = async (
  dayKey = getDayKey()
): Promise<{ postId: string; created: boolean }> => {
  const guardKey = `mt2:posted:${dayKey}`;
  const existing = await redis.get(guardKey);
  if (existing) return { postId: existing, created: false };

  const post = await createPost(dayKey);
  await redis.set(guardKey, post.id, {
    expiration: new Date(Date.now() + 7 * 86_400_000),
  });
  return { postId: post.id, created: true };
};
