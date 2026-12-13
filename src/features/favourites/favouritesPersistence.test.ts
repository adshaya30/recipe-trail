import { describe, expect, it, jest } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { persistFavourites } from './favouritesStorage';
import { loadFavouritesForUser, type FavouriteRecipe } from './favouritesSlice';

const recipe: FavouriteRecipe = {
  idMeal: '52804',
  strMeal: 'Chicken Handi',
  strMealThumb: 'https://example.com/chicken-handi.jpg',
  category: 'Chicken',
};

describe('favourites persistence', () => {
  it('writes and restores the active user list with its recipe image', async () => {
    await persistFavourites(73, [recipe]);
    const dispatch = jest.fn();
    const getState = jest.fn(() => ({}));
    const restoredAction = await loadFavouritesForUser(73)(dispatch, getState, undefined);

    expect(restoredAction.payload).toEqual([recipe]);
    expect(AsyncStorage.getItem).toHaveBeenCalledWith('recipe-trail.favourites.v1.73');
  });
});
