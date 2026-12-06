import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { context } from '@devvit/web/server';
import { getDayKey } from '../../shared/game';
import { ensureDailyPost } from '../core/dailyPost';
import { resetUserDay } from '../core/storage';

export const menu = new Hono();

menu.post('/post-create', async (c) => {
  try {
    const { postId } = await ensureDailyPost();
    const urlId = postId.startsWith('t3_') ? postId.slice(3) : postId;

    return c.json<UiResponse>(
      {
        navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${urlId}`,
      },
      200
    );
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    return c.json<UiResponse>(
      {
        showToast: 'Could not create today’s Mother Tongue post.',
      },
      400
    );
  }
});

menu.post('/reset-run', async (c) => {
  const userId = context.userId;
  if (!userId) {
    return c.json<UiResponse>(
      { showToast: 'Log in to reset your run.' },
      400
    );
  }

  try {
    await resetUserDay(getDayKey(), userId);
    return c.json<UiResponse>(
      {
        showToast:
          'Today’s run reset. Reopen the post or refresh to play again.',
      },
      200
    );
  } catch (error) {
    console.error(`Error resetting run: ${error}`);
    return c.json<UiResponse>(
      { showToast: 'Could not reset today’s run.' },
      400
    );
  }
});
