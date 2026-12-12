import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const recipeCategories = ['Chicken', 'Seafood', 'Vegetarian'] as const;
export type RecipeCategory = (typeof recipeCategories)[number];

export type MealSummary = {
  idMeal: string;
  strMeal: string;
  strMealThumb: string | null;
  category: RecipeCategory;
};

type MealFilterItem = Omit<MealSummary, 'category'>;
type MealFilterResponse = { meals: MealFilterItem[] | null };
export const ingredientNumbers = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
  11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
] as const;
type IngredientNumber = (typeof ingredientNumbers)[number];
type IngredientFields = {
  [N in IngredientNumber as `strIngredient${N}`]: string | null;
} & {
  [N in IngredientNumber as `strMeasure${N}`]: string | null;
};

export type Meal = IngredientFields & {
  idMeal: string;
  strMeal: string;
  strCategory: string | null;
  strMealThumb: string | null;
  strInstructions: string | null;
};

type MealDetailResponse = { meals: Meal[] | null };

export const mealApi = createApi({
  reducerPath: 'mealApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'https://www.themealdb.com/api/json/v1/1/' }),
  endpoints: (builder) => ({
    getMealsByCategory: builder.query<MealSummary[], RecipeCategory>({
      query: (category) => ({ url: 'filter.php', params: { c: category } }),
      transformResponse: (response: MealFilterResponse, _meta, category) =>
        (response.meals ?? []).map((meal) => ({ ...meal, category })),
    }),
    getMealById: builder.query<Meal | null, string>({
      query: (mealId) => ({ url: 'lookup.php', params: { i: mealId } }),
      transformResponse: (response: MealDetailResponse) => response.meals?.[0] ?? null,
    }),
  }),
});

export const { useGetMealsByCategoryQuery, useGetMealByIdQuery } = mealApi;
