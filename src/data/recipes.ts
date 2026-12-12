export type RecipeCategory = 'Chicken' | 'Seafood' | 'Vegetarian';
export type Recipe = { id:string; title:string; category:RecipeCategory; time:string; description:string; ingredients:string[]; icon:'sun'|'coffee' };
export const recipes:Recipe[] = [
 { id:'lemon-herb-chicken', title:'Lemon Herb Chicken', category:'Chicken', time:'30 min', description:'Bright lemon, garlic and garden herbs make this a simple weeknight favourite.', ingredients:['Chicken breast','Lemon','Garlic','Fresh parsley','Olive oil'], icon:'sun' },
 { id:'coastal-coconut-curry', title:'Coastal Coconut Curry', category:'Seafood', time:'25 min', description:'A gentle coconut curry with warming spices and tender fish.', ingredients:['White fish','Coconut milk','Ginger','Curry leaves','Lime'], icon:'coffee' }
];
export const getRecipe=(mealId:string)=>recipes.find((recipe)=>recipe.id===mealId);
