import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { sessionEnded, sessionStarted } from '../auth/sessionSlice';

export type FavouriteRecipe = {
  idMeal: string;
  strMeal: string;
  strMealThumb: string | null;
  category: string;
};

type FavouritesState = {
  userId: number | null;
  items: FavouriteRecipe[];
  status: 'idle' | 'loading' | 'ready' | 'error';
  persistenceError: boolean;
};

const initialState: FavouritesState = {
  userId: null,
  items: [],
  status: 'idle',
  persistenceError: false,
};

const storageKey = (userId: number) => `recipe-trail.favourites.v1.${userId}`;

function isFavouriteRecipe(value: unknown): value is FavouriteRecipe {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<FavouriteRecipe>;
  return typeof item.idMeal === 'string'
    && typeof item.strMeal === 'string'
    && (typeof item.strMealThumb === 'string' || item.strMealThumb === null)
    && typeof item.category === 'string';
}

export const loadFavouritesForUser = createAsyncThunk(
  'favourites/loadForUser',
  async (userId: number) => {
    const saved = await AsyncStorage.getItem(storageKey(userId));
    if (!saved) return [] as FavouriteRecipe[];
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed) || !parsed.every(isFavouriteRecipe)) {
      throw new Error('Saved favourites have an invalid format.');
    }
    return parsed;
  },
);

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    favouriteToggled(state, action: PayloadAction<FavouriteRecipe>) {
      if (state.status !== 'ready' || state.userId === null) return;
      const index = state.items.findIndex((item) => item.idMeal === action.payload.idMeal);
      if (index >= 0) state.items.splice(index, 1);
      else state.items.push(action.payload);
      state.persistenceError = false;
    },
    favouritesPersistenceFailed(state, action: PayloadAction<number>) {
      if (state.userId === action.payload && state.status === 'ready') {
        state.persistenceError = true;
      }
    },
    favouritesPersistenceSucceeded(state, action: PayloadAction<number>) {
      if (state.userId === action.payload && state.status === 'ready') {
        state.persistenceError = false;
      }
    },
    favouritesCleared() {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sessionStarted, (_state, action) => ({
        userId: action.payload.id,
        items: [],
        status: 'loading',
        persistenceError: false,
      }))
      .addCase(sessionEnded, () => initialState)
      .addCase(loadFavouritesForUser.pending, (state, action) => {
        if (state.userId === action.meta.arg) {
          state.status = 'loading';
          state.items = [];
          state.persistenceError = false;
        }
      })
      .addCase(loadFavouritesForUser.fulfilled, (state, action) => {
        if (state.userId === action.meta.arg) {
          state.items = action.payload;
          state.status = 'ready';
          state.persistenceError = false;
        }
      })
      .addCase(loadFavouritesForUser.rejected, (state, action) => {
        if (state.userId === action.meta.arg) {
          state.items = [];
          state.status = 'error';
        }
      });
  },
});

export const { favouriteToggled, favouritesPersistenceFailed, favouritesPersistenceSucceeded, favouritesCleared } = favouritesSlice.actions;
export default favouritesSlice.reducer;
export { storageKey as favouritesStorageKey };
