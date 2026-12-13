import { describe, expect, it } from '@jest/globals';
import type { MealSummary } from '../../services/mealApi';
import { filterMealsByCategory } from './filterMeals';

const meals: MealSummary[] = [
  { idMeal: '1', strMeal: 'Chicken Handi', strMealThumb: 'https://example.com/chicken.jpg', category: 'Chicken' },
  { idMeal: '2', strMeal: 'Salmon Prawn Risotto', strMealThumb: null, category: 'Seafood' },
  { idMeal: '3', strMeal: 'Vegetarian Casserole', strMealThumb: null, category: 'Vegetarian' },
];

describe('filterMealsByCategory', () => {
  it('shows every search result for All', () => {
    expect(filterMealsByCategory(meals, 'All')).toEqual(meals);
  });

  it('filters search results by category without dropping result details', () => {
    expect(filterMealsByCategory(meals, 'Seafood')).toEqual([meals[1]]);
    expect(filterMealsByCategory(meals, 'Chicken')[0]?.strMealThumb).toBe('https://example.com/chicken.jpg');
  });

  it('matches category names without case or surrounding whitespace differences', () => {
    expect(filterMealsByCategory([{ ...meals[1], category: ' seafood ' }], 'Seafood')).toEqual([{ ...meals[1], category: ' seafood ' }]);
  });
});
