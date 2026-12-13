import AsyncStorage from '@react-native-async-storage/async-storage';
import { userDataStorageKey } from './userDataSlice';
import type { HomeCategory, ShoppingRecipeGroup } from './userDataSlice';
import type { MealSummary } from '../../services/mealApi';

export type PersistedUserData = {
  shoppingGroups: ShoppingRecipeGroup[];
  defaultHomeCategory: HomeCategory;
  recentlyViewed: MealSummary[];
};

const writeQueues = new Map<number, Promise<void>>();

export function persistUserData(userId: number, data: PersistedUserData) {
  const snapshot = JSON.stringify(data);
  const previous = writeQueues.get(userId) ?? Promise.resolve();
  const next = previous
    .catch(() => undefined)
    .then(() => AsyncStorage.setItem(userDataStorageKey(userId), snapshot));
  writeQueues.set(userId, next);
  void next.finally(() => {
    if (writeQueues.get(userId) === next) writeQueues.delete(userId);
  }).catch(() => undefined);
  return next;
}
