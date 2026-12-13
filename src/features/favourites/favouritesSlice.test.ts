import { describe, expect, it } from '@jest/globals';
import reducer, { favouriteToggled, type FavouriteRecipe } from './favouritesSlice';

const recipe: FavouriteRecipe = {
  idMeal: '52804',
  strMeal: 'Chicken Handi',
  strMealThumb: 'https://www.themealdb.com/images/media/meals/wyxwsp1486979827.jpg',
  category: 'Chicken',
};

describe('favourites reducer', () => {
  it('adds and removes a recipe by meal ID while retaining its image URL', () => {
    const readyState = { userId: 7, items: [], status: 'ready' as const, persistenceError: false };
    const added = reducer(readyState, favouriteToggled(recipe));
    expect(added.items).toEqual([recipe]);
    expect(added.items[0]?.strMealThumb).toBe(recipe.strMealThumb);

    const removed = reducer(added, favouriteToggled({ ...recipe, strMealThumb: null }));
    expect(removed.items).toEqual([]);
  });

  it('ignores toggles until the active user list has hydrated', () => {
    const loadingState = { userId: 7, items: [], status: 'loading' as const, persistenceError: false };
    expect(reducer(loadingState, favouriteToggled(recipe))).toEqual(loadingState);
  });
});
