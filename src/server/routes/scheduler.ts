import { Hono } from 'hono';
import { getDayKey } from '../../shared/game';
import { ensureDailyPost } from '../core/dailyPost';

export const scheduler = new Hono();

scheduler.post('/daily-post', async (c) => {
  const dayKey = getDayKey();
  const { postId, created } = await ensureDailyPost(dayKey);

  return c.json({
    status: created ? 'success' : 'skipped',
    postId,
  });
});
