import { storage } from '@/utils/storage';

const KEY = 'of_recently_viewed';

export const getViewedIds = () => storage.get(KEY, []);

export const trackViewed = (id) => {
  const list = getViewedIds().filter((x) => x !== id);
  list.unshift(id);
  storage.set(KEY, list.slice(0, 10));
};