import AsyncStorage from '@react-native-async-storage/async-storage';
import { FavouriteRecipe, favouritesStorageKey } from './favouritesSlice';

const writeQueues = new Map<number, Promise<void>>();

export function persistFavourites(userId: number, items: FavouriteRecipe[]) {
  const snapshot = JSON.stringify(items);
  const previous = writeQueues.get(userId) ?? Promise.resolve();
  const next = previous
    .catch(() => undefined)
    .then(() => AsyncStorage.setItem(favouritesStorageKey(userId), snapshot));
  writeQueues.set(userId, next);
  void next.finally(() => {
    if (writeQueues.get(userId) === next) writeQueues.delete(userId);
  }).catch(() => undefined);
  return next;
}
