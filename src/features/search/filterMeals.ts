import type { MealSummary } from '../../services/mealApi';
import type { HomeCategory } from '../userData/userDataSlice';

export function filterMealsByCategory(meals: MealSummary[], category: HomeCategory): MealSummary[] {
  if (category === 'All') return meals;
  const normalizedCategory = category.toLocaleLowerCase();
  return meals.filter((meal) => meal.category.trim().toLocaleLowerCase() === normalizedCategory);
}
