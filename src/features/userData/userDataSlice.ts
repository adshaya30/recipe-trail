import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { sessionEnded, sessionStarted } from '../auth/sessionSlice';
import { MealSummary, RecipeCategory, recipeCategories } from '../../services/mealApi';

export type HomeCategory = 'All' | RecipeCategory;
export type ShoppingItem = { id: string; ingredient: string; quantity: string; checked: boolean };
export type ShoppingRecipeGroup = { mealId: string; recipeName: string; items: ShoppingItem[] };

type UserDataState = {
  userId: number | null;
  status: 'idle' | 'loading' | 'ready' | 'error';
  shoppingGroups: ShoppingRecipeGroup[];
  defaultHomeCategory: HomeCategory;
  recentlyViewed: MealSummary[];
  persistenceError: boolean;
};

const initialState: UserDataState = {
  userId: null,
  status: 'idle',
  shoppingGroups: [],
  defaultHomeCategory: 'All',
  recentlyViewed: [],
  persistenceError: false,
};

export const userDataStorageKey = (userId: number) => `recipe-trail.user-data.v1.${userId}`;

function isCategory(value: unknown): value is HomeCategory {
  return value === 'All' || (typeof value === 'string' && recipeCategories.includes(value as RecipeCategory));
}

function isMealSummary(value: unknown): value is MealSummary {
  if (!value || typeof value !== 'object') return false;
  const meal = value as Partial<MealSummary>;
  return typeof meal.idMeal === 'string'
    && typeof meal.strMeal === 'string'
    && (typeof meal.strMealThumb === 'string' || meal.strMealThumb === null)
    && typeof meal.category === 'string';
}

function isShoppingGroup(value: unknown): value is ShoppingRecipeGroup {
  if (!value || typeof value !== 'object') return false;
  const group = value as Partial<ShoppingRecipeGroup>;
  return typeof group.mealId === 'string'
    && typeof group.recipeName === 'string'
    && Array.isArray(group.items)
    && group.items.every((item) => Boolean(item)
      && typeof item.id === 'string'
      && typeof item.ingredient === 'string'
      && typeof item.quantity === 'string'
      && typeof item.checked === 'boolean');
}

type StoredUserData = Pick<UserDataState, 'shoppingGroups' | 'defaultHomeCategory' | 'recentlyViewed'>;

export const loadUserData = createAsyncThunk('userData/load', async (userId: number): Promise<StoredUserData> => {
  const stored = await AsyncStorage.getItem(userDataStorageKey(userId));
  if (!stored) return { shoppingGroups: [], defaultHomeCategory: 'All', recentlyViewed: [] };
  const parsed: unknown = JSON.parse(stored);
  if (!parsed || typeof parsed !== 'object') throw new Error('Saved user data is invalid.');
  const value = parsed as Partial<StoredUserData>;
  if (!Array.isArray(value.shoppingGroups) || !value.shoppingGroups.every(isShoppingGroup)
    || !isCategory(value.defaultHomeCategory)
    || !Array.isArray(value.recentlyViewed) || !value.recentlyViewed.every(isMealSummary)) {
    throw new Error('Saved user data is invalid.');
  }
  return {
    shoppingGroups: value.shoppingGroups,
    defaultHomeCategory: value.defaultHomeCategory,
    recentlyViewed: value.recentlyViewed.slice(0, 5),
  };
});

const userDataSlice = createSlice({
  name: 'userData',
  initialState,
  reducers: {
    shoppingRecipeAdded(state, action: PayloadAction<ShoppingRecipeGroup>) {
      if (state.status !== 'ready' || state.userId === null) return;
      if (state.shoppingGroups.some((group) => group.mealId === action.payload.mealId)) return;
      state.shoppingGroups.push(action.payload);
      state.persistenceError = false;
    },
    shoppingItemToggled(state, action: PayloadAction<{ mealId: string; itemId: string }>) {
      if (state.status !== 'ready') return;
      const group = state.shoppingGroups.find((item) => item.mealId === action.payload.mealId);
      const item = group?.items.find((entry) => entry.id === action.payload.itemId);
      if (item) {
        item.checked = !item.checked;
        state.persistenceError = false;
      }
    },
    shoppingRecipeRemoved(state, action: PayloadAction<string>) {
      if (state.status !== 'ready') return;
      state.shoppingGroups = state.shoppingGroups.filter((group) => group.mealId !== action.payload);
      state.persistenceError = false;
    },
    defaultHomeCategoryChanged(state, action: PayloadAction<HomeCategory>) {
      if (state.status !== 'ready') return;
      state.defaultHomeCategory = action.payload;
      state.persistenceError = false;
    },
    recipeViewed(state, action: PayloadAction<MealSummary>) {
      if (state.status !== 'ready') return;
      state.recentlyViewed = [
        action.payload,
        ...state.recentlyViewed.filter((meal) => meal.idMeal !== action.payload.idMeal),
      ].slice(0, 5);
      state.persistenceError = false;
    },
    userDataPersistenceFailed(state, action: PayloadAction<number>) {
      if (state.userId === action.payload && state.status === 'ready') state.persistenceError = true;
    },
    userDataPersistenceSucceeded(state, action: PayloadAction<number>) {
      if (state.userId === action.payload && state.status === 'ready') state.persistenceError = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sessionStarted, (_state, action) => ({ ...initialState, userId: action.payload.id, status: 'loading' }))
      .addCase(sessionEnded, () => initialState)
      .addCase(loadUserData.pending, (state, action) => {
        if (state.userId === action.meta.arg) {
          state.status = 'loading';
          state.shoppingGroups = [];
          state.defaultHomeCategory = 'All';
          state.recentlyViewed = [];
          state.persistenceError = false;
        }
      })
      .addCase(loadUserData.fulfilled, (state, action) => {
        if (state.userId === action.meta.arg) {
          state.shoppingGroups = action.payload.shoppingGroups;
          state.defaultHomeCategory = action.payload.defaultHomeCategory;
          state.recentlyViewed = action.payload.recentlyViewed;
          state.status = 'ready';
          state.persistenceError = false;
        }
      })
      .addCase(loadUserData.rejected, (state, action) => {
        if (state.userId === action.meta.arg) {
          state.status = 'error';
          state.persistenceError = false;
        }
      });
  },
});

export const {
  shoppingRecipeAdded,
  shoppingItemToggled,
  shoppingRecipeRemoved,
  defaultHomeCategoryChanged,
  recipeViewed,
  userDataPersistenceFailed,
  userDataPersistenceSucceeded,
} = userDataSlice.actions;

export default userDataSlice.reducer;
