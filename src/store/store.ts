import { configureStore } from '@reduxjs/toolkit';
import { mealApi } from '../services/mealApi';
import sessionReducer from '../features/auth/sessionSlice';
import favouritesReducer from '../features/favourites/favouritesSlice';
import userDataReducer from '../features/userData/userDataSlice';

export const store = configureStore({
  reducer: {
    [mealApi.reducerPath]: mealApi.reducer,
    session: sessionReducer,
    favourites: favouritesReducer,
    userData: userDataReducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(mealApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
