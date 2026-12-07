const STORAGE_KEY = 'mt2:how-to-play:v1';

export const hasSeenHowToPlay = (): boolean => {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'seen';
  } catch {
    return false;
  }
};

export const markHowToPlaySeen = (): void => {
  try {
    window.localStorage.setItem(STORAGE_KEY, 'seen');
  } catch {
    // Storage can be unavailable inside some embeds. The sheet still works.
  }
};
