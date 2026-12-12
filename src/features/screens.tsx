import { router, useLocalSearchParams } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button, Brand, Empty, ErrorState, Field, LoadingState, Notice, RecipeCard } from '../components/Shared';
import { Page } from '../components/Page';
import { MealImage } from '../components/MealImage';
import { ingredientNumbers, MealSummary, useGetMealByIdQuery, useGetMealsByCategoryQuery } from '../services/mealApi';
import { colors, radii, spacing, type } from '../theme/tokens';

export function SignIn() {
  return (
    <Page>
      <View style={s.intro}>
        <Brand />
        <Text style={s.kicker}>GOOD FOOD, ONE STEP AT A TIME</Text>
        <Text style={s.display}>Welcome back</Text>
        <Text style={s.muted}>Sign in to keep your cooking journey close.</Text>
      </View>
      <Field label="Username" placeholder="Your username" />
      <Field label="Password" placeholder="Your password" secureTextEntry />
      <Button title="Sign in — coming later" />
      <Notice>Sign in is unavailable until authentication is implemented.</Notice>
      <Pressable onPress={() => router.push('/(auth)/register')} style={s.link}>
        <Text style={s.linkText}>New to Recipe Trail? <Text style={s.strong}>Create account</Text></Text>
        <Feather name="arrow-right" size={16} color={colors.primary} />
      </Pressable>
      {__DEV__ && (
        <View style={s.preview}>
          <Text style={s.previewLabel}>DEVELOPMENT PREVIEW</Text>
          <Text style={s.muted}>Explore the signed-in screens with sample recipes.</Text>
          <Pressable accessibilityRole="button" onPress={() => router.replace('/(tabs)/(home)')} style={s.previewButton}>
            <Text style={s.strong}>Preview app</Text>
            <Feather name="arrow-up-right" size={17} color={colors.primary} />
          </Pressable>
          <Text style={s.smallMuted}>Remove this development-only entry when real authentication is added.</Text>
        </View>
      )}
    </Page>
  );
}

export function Register() {
  return (
    <Page>
      <Brand />
      <Text style={s.title}>Create your account</Text>
      <Text style={s.muted}>A little space for the recipes you love.</Text>
      <Field label="Full name" placeholder="Your name" autoCapitalize="words" />
      <Field label="Username" placeholder="Choose a username" />
      <Field label="Email" placeholder="you@example.com" keyboardType="email-address" />
      <Field label="Password" placeholder="Create a password" secureTextEntry />
      <Field label="Confirm password" placeholder="Enter your password again" secureTextEntry />
      <Button title="Create account — coming later" />
      <Notice>Registration is unavailable until authentication is implemented.</Notice>
      <Pressable accessibilityRole="link" onPress={() => router.back()} style={s.registerLink}>
        <Text style={s.linkText}>Already have an account? <Text style={s.strong}>Sign in</Text></Text>
      </Pressable>
    </Page>
  );
}

export function Home() {
  const chicken = useGetMealsByCategoryQuery('Chicken');
  const seafood = useGetMealsByCategoryQuery('Seafood');
  const vegetarian = useGetMealsByCategoryQuery('Vegetarian');
  const queries = [chicken, seafood, vegetarian];
  const isLoading = queries.some((query) => query.isLoading);
  const isError = queries.some((query) => query.isError);

  const items = useMemo(() => {
    const selected: MealSummary[] = [];
    const seen = new Set<string>();
    [chicken.data, seafood.data, vegetarian.data].forEach((categoryMeals) => {
      categoryMeals?.slice(0, 4).forEach((meal) => {
        if (!seen.has(meal.idMeal)) {
          seen.add(meal.idMeal);
          selected.push(meal);
        }
      });
    });
    return selected;
  }, [chicken.data, seafood.data, vegetarian.data]);

  return (
    <Page>
      <Brand />
      <View style={s.homeHead}>
        <View>
          <Text style={s.kicker}>YOUR NEXT FAVOURITE</Text>
          <Text style={s.title}>Explore recipes</Text>
        </View>
        <View style={s.avatar}><Feather name="sun" size={21} color={colors.primary} /></View>
      </View>
      <View style={s.search}>
        <Feather name="search" size={19} color={colors.muted} />
        <TextInput editable={false} placeholder="Search recipes or ingredients" placeholderTextColor={colors.muted} style={s.searchInput} />
        <Feather name="sliders" size={18} color={colors.muted} />
      </View>
      <Text style={s.smallMuted}>Smart Search is coming in a later phase.</Text>
      <View style={s.chips}>
        {['All', 'Chicken', 'Seafood', 'Vegetarian'].map((item) => {
          const selected = item === 'All';
          return (
            <View key={item} style={[s.chip, selected && s.chipSelected]}>
              <Text style={[s.chipText, selected && s.chipTextSelected]}>{item}</Text>
            </View>
          );
        })}
      </View>
      <View style={s.section}>
        <Text style={s.sectionTitle}>A little inspiration</Text>
        <Text style={s.smallMuted}>FROM THEMEALDB</Text>
      </View>
      {isLoading ? (
        <LoadingState message="Finding something delicious…" />
      ) : isError ? (
        <ErrorState
          message="Check your connection, then try again."
          onRetry={() => { void Promise.all(queries.map((query) => query.refetch())); }}
        />
      ) : items.length === 0 ? (
        <Empty icon="clock" title="No recipes found" message="There are no recipes in these categories right now." />
      ) : (
        items.map((meal) => (
          <RecipeCard
            key={meal.idMeal}
            meal={meal}
            onPress={() => router.push({ pathname: '/(tabs)/(home)/recipe/[mealId]', params: { mealId: meal.idMeal } })}
          />
        ))
      )}
    </Page>
  );
}

export function Details() {
  const { mealId } = useLocalSearchParams<{ mealId: string }>();
  const query = useGetMealByIdQuery(mealId);

  if (query.isLoading) {
    return (
      <Page>
        <BackButton />
        <LoadingState message="Loading recipe…" />
      </Page>
    );
  }

  if (query.isError) {
    return (
      <Page>
        <BackButton />
        <ErrorState
          title="Couldn’t load this recipe"
          message="Check your connection, then try again."
          onRetry={() => { void query.refetch(); }}
        />
      </Page>
    );
  }

  const meal = query.data;
  if (!meal) {
    return (
      <Page>
        <BackButton />
        <Empty icon="clock" title="Recipe not found" message="This meal is no longer available." />
      </Page>
    );
  }

  const ingredients = ingredientNumbers
    .map((number) => {
      const ingredient = meal[('strIngredient' + number) as keyof typeof meal]?.trim() ?? '';
      const quantity = meal[('strMeasure' + number) as keyof typeof meal]?.trim() ?? '';
      return ingredient ? { ingredient, quantity } : null;
    })
    .filter((entry): entry is { ingredient: string; quantity: string } => entry !== null);

  return (
    <Page>
      <BackButton />
      <MealImage uri={meal.strMealThumb} variant="detail" label={meal.strMeal} />
      <Text style={s.category}>{meal.strCategory?.trim() || 'Uncategorized'}</Text>
      <Text style={s.title}>{meal.strMeal}</Text>
      <Text style={s.sectionTitle}>Ingredients</Text>
      <View style={s.ingredients}>
        {ingredients.length ? ingredients.map(({ ingredient, quantity }) => (
          <View key={ingredient} style={s.ingredient}>
            <View style={s.dot} />
            <Text style={s.ingredientText}>{quantity ? quantity + ' ' : ''}{ingredient}</Text>
          </View>
        )) : <Text style={s.muted}>No ingredients listed for this recipe.</Text>}
      </View>
      <Text style={s.sectionTitle}>Instructions</Text>
      <Text style={s.instructions}>{meal.strInstructions?.trim() || 'No written instructions are available for this recipe.'}</Text>
      <Button title="Add to favourites — coming later" icon="heart" />
      <Button title="Add ingredients to list — coming later" icon="shopping-bag" />
      <Button title="Start cooking — coming later" icon="play" />
      <Notice>Favourites, shopping list, and guided cooking actions are planned for later phases.</Notice>
    </Page>
  );
}

function BackButton() {
  return (
    <Pressable accessibilityRole="button" onPress={() => router.back()} style={s.back}>
      <Feather name="arrow-left" size={20} color={colors.text} />
      <Text style={s.backText}>Back</Text>
    </Pressable>
  );
}

export function Favourites() {
  return <Page><Text style={s.title}>Favourites</Text><Empty icon="heart" title="Your favourites will live here" message="Save recipes you love and they’ll be easy to find here." /></Page>;
}
export function Shopping() {
  return <Page><Text style={s.title}>Shopping List</Text><Empty icon="shopping-bag" title="Your list is ready when you are" message="Ingredients you add from recipes will show up here in a future phase." /></Page>;
}
export function Profile() {
  return <Page><Text style={s.title}>Profile</Text><View style={s.account}><View style={s.avatar}><Feather name="user" size={24} color={colors.primary} /></View><View><Text style={s.ingredientText}>Your cooking profile</Text><Text style={s.smallMuted}>Sign in to personalize your trail</Text></View></View><Text style={s.sectionTitle}>Cooking preferences</Text><View style={s.account}><Feather name="sliders" size={18} color={colors.selectedText} /><Text style={[s.ingredientText,{flex:1}]}>Diet and cuisine preferences</Text><Feather name="chevron-right" size={18} color={colors.muted} /></View><Notice>Preference settings will be available in a later phase.</Notice><Text style={s.sectionTitle}>Recently viewed</Text><Empty icon="clock" title="Nothing here yet" message="Recipes you visit will appear here in a future phase." /></Page>;
}

const s = StyleSheet.create({
  intro:{gap:spacing.md,paddingTop:spacing.xl,marginBottom:spacing.md}, kicker:{color:colors.primary,fontSize:type.caption,fontWeight:'800',letterSpacing:1.3}, display:{color:colors.text,fontSize:type.display,fontWeight:'800'}, title:{color:colors.text,fontSize:type.title,fontWeight:'800'}, muted:{color:colors.muted,fontSize:type.body,lineHeight:24}, instructions:{color:colors.text,fontSize:type.body,lineHeight:26},
  registerLink:{minHeight:48,justifyContent:'center'}, link:{minHeight:52,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:4}, linkText:{color:colors.text,textAlign:'center',paddingVertical:12}, strong:{color:colors.primary,fontWeight:'800'}, preview:{marginTop:8,padding:spacing.md,backgroundColor:colors.surface,borderColor:colors.border,borderWidth:1,borderRadius:18,gap:8}, previewLabel:{color:colors.selectedText,fontSize:type.caption,fontWeight:'800',letterSpacing:1}, previewButton:{minHeight:48,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8,borderRadius:12,backgroundColor:colors.selected}, smallMuted:{color:colors.muted,fontSize:type.caption,lineHeight:18},
  homeHead:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:spacing.md}, avatar:{width:48,height:48,borderRadius:radii.pill,backgroundColor:colors.selected,alignItems:'center',justifyContent:'center'}, search:{minHeight:54,flexDirection:'row',alignItems:'center',gap:8,borderColor:colors.border,borderWidth:1,borderRadius:radii.md,backgroundColor:colors.surface,paddingHorizontal:spacing.md}, searchInput:{color:colors.text,fontSize:type.small,flex:1,minHeight:50},
  chips:{flexDirection:'row',gap:8,flexWrap:'wrap'}, chip:{minHeight:48,justifyContent:'center',paddingHorizontal:spacing.md,borderRadius:radii.pill,borderWidth:1,borderColor:colors.border,backgroundColor:colors.surface}, chipSelected:{backgroundColor:colors.selected,borderColor:colors.selected}, chipText:{color:colors.text,fontSize:type.small,fontWeight:'700'}, chipTextSelected:{color:colors.selectedText}, section:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:spacing.sm}, sectionTitle:{color:colors.text,fontSize:type.subtitle,fontWeight:'800'},
  category:{alignSelf:'flex-start',color:colors.selectedText,backgroundColor:colors.selected,overflow:'hidden',paddingHorizontal:12,paddingVertical:6,borderRadius:radii.pill,fontSize:type.caption,fontWeight:'700'}, back:{minHeight:48,flexDirection:'row',alignItems:'center',gap:8}, backText:{color:colors.text,fontWeight:'700',fontSize:type.body}, ingredients:{backgroundColor:colors.surface,padding:spacing.md,borderColor:colors.border,borderWidth:1,borderRadius:radii.md,gap:spacing.md}, ingredient:{flexDirection:'row',alignItems:'center',gap:spacing.md,minHeight:32}, ingredientText:{color:colors.text,fontSize:type.body,fontWeight:'700'}, dot:{width:9,height:9,borderRadius:radii.pill,backgroundColor:colors.primary}, account:{flexDirection:'row',alignItems:'center',gap:spacing.md,padding:spacing.md,backgroundColor:colors.surface,borderColor:colors.border,borderWidth:1,borderRadius:radii.lg}
});
