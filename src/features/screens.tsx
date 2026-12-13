import { Link, Redirect, router, useLocalSearchParams } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button, Brand, Empty, ErrorState, FavouriteButton, LoadingState, Notice, RecipeCard } from '../components/Shared';
import { Page } from '../components/Page';
import { MealImage } from '../components/MealImage';
import { ingredientNumbers, MealSummary, recipeCategories, useGetMealByIdQuery, useGetMealsByCategoryQuery, useSearchMealsQuery } from '../services/mealApi';
import { type Palette, radii, spacing, type } from '../theme/tokens';
import { useThemeStyles } from '../theme/ThemeProvider';
import { clearAccessToken } from './auth/sessionStorage';
import { sessionEnded } from './auth/sessionSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { favouriteToggled, favouritesPersistenceSucceeded, loadFavouritesForUser } from './favourites/favouritesSlice';
import { persistFavourites } from './favourites/favouritesStorage';
import { defaultHomeCategoryChanged, HomeCategory, loadUserData, recipeViewed, shoppingItemToggled, shoppingRecipeAdded, shoppingRecipeRemoved } from './userData/userDataSlice';
import { filterMealsByCategory } from './search/filterMeals';

export function Home() {
  const { colors, mode, toggle, styles: s } = useThemeStyles(createStyles);
  const dispatch = useAppDispatch();
  const [searchText, setSearchText] = useState('');
  const [debouncedText, setDebouncedText] = useState('');
  const [categorySelection, setCategorySelection] = useState<{ userId: number | null; category: HomeCategory }>({ userId: null, category: 'All' });
  const userData = useAppSelector((state) => state.userData);
  const selectedCategory = categorySelection.userId === userData.userId
    ? categorySelection.category
    : userData.status === 'ready' ? userData.defaultHomeCategory : 'All';
  const searchTerm = debouncedText.trim();
  const hasVisibleSearch = Boolean(searchText.trim() || searchTerm);
  const isDebouncing = searchText.trim() !== searchTerm;

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedText(searchText.trim()), 350);
    return () => clearTimeout(timeout);
  }, [searchText]);

  const chicken = useGetMealsByCategoryQuery('Chicken', { skip: hasVisibleSearch });
  const seafood = useGetMealsByCategoryQuery('Seafood', { skip: hasVisibleSearch });
  const vegetarian = useGetMealsByCategoryQuery('Vegetarian', { skip: hasVisibleSearch });
  const search = useSearchMealsQuery(searchTerm, { skip: !searchTerm });
  const queries = [chicken, seafood, vegetarian];
  const favourites = useAppSelector((state) => state.favourites);

  const browseItems = useMemo(() => {
    const selected: MealSummary[] = [];
    const seen = new Set<string>();
    [chicken.currentData, seafood.currentData, vegetarian.currentData].forEach((categoryMeals) => {
      categoryMeals?.slice(0, 4).forEach((meal) => {
        if (!seen.has(meal.idMeal)) {
          seen.add(meal.idMeal);
          selected.push(meal);
        }
      });
    });
    return selected;
  }, [chicken.currentData, seafood.currentData, vegetarian.currentData]);

  const sourceItems = searchTerm ? search.currentData ?? [] : browseItems;
  const items = filterMealsByCategory(sourceItems, selectedCategory);
  const isLoading = isDebouncing || (searchTerm ? search.isLoading : queries.some((query) => query.isLoading));
  const isError = !isDebouncing && (searchTerm ? search.isError : queries.some((query) => query.isError));

  function clearSearchAndCategory() {
    setSearchText('');
    setDebouncedText('');
    setCategorySelection({ userId: userData.userId, category: 'All' });
  }

  const retry = () => {
    if (searchTerm) void search.refetch();
    else void Promise.all(queries.map((query) => query.refetch()));
  };

  return (
    <Page>
      <Brand />
      <View style={s.homeHead}>
        <View>
          <Text style={s.kicker}>YOUR NEXT FAVOURITE</Text>
          <Text style={s.title}>Explore recipes</Text>
        </View>
        <Pressable accessibilityRole="switch" accessibilityLabel="Dark mode" accessibilityState={{ checked: mode === 'dark' }} onPress={toggle} style={s.avatar}>
          <Feather name={mode === 'dark' ? 'moon' : 'sun'} size={21} color={colors.primary} />
        </Pressable>
      </View>
      <View style={s.search}>
        <Feather name="search" size={19} color={colors.muted} />
        <TextInput value={searchText} onChangeText={setSearchText} returnKeyType="search" placeholder="Search recipes" placeholderTextColor={colors.muted} style={s.searchInput} />
        <Feather name="sliders" size={18} color={colors.muted} />
      </View>
      {(searchText.length > 0 || selectedCategory !== 'All') && <Pressable accessibilityRole="button" onPress={clearSearchAndCategory} style={s.clearSearch}><Feather name="x-circle" size={16} color={colors.primary}/><Text style={s.clearSearchText}>Clear search and filters</Text></Pressable>}
      <View style={s.chips}>
        {(['All', ...recipeCategories] as const).map((item) => {
          const selected = item === selectedCategory;
          return (
            <Pressable key={item} accessibilityRole="button" accessibilityState={{ selected }} onPress={() => setCategorySelection({ userId: userData.userId, category: item })} style={[s.chip, s.homeChip, selected && s.chipSelected]}>
              <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[s.chipText, selected && s.chipTextSelected]}>{item}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={s.section}>
        <Text style={s.sectionTitle}>A little inspiration</Text>
      </View>
      {isLoading ? (
        <LoadingState message="Finding something delicious…" />
      ) : isError ? (
        <ErrorState
          message="Check your connection, then try again."
          onRetry={retry}
        />
      ) : items.length === 0 ? (
        <View style={s.noResults}><Empty icon="clock" title="No recipes found" message={searchTerm ? `No recipes match “${searchTerm}”.` : 'There are no recipes in this category right now.'}/><Pressable accessibilityRole="button" onPress={clearSearchAndCategory} style={s.clearButton}><Text style={s.clearButtonText}>Clear search and filters</Text></Pressable></View>
      ) : (
        items.map((meal) => (
          <RecipeCard
            key={meal.idMeal}
            meal={meal}
            isFavourite={favourites.status === 'ready' && favourites.items.some((item) => item.idMeal === meal.idMeal)}
            favouriteDisabled={favourites.status !== 'ready'}
            onToggleFavourite={() => dispatch(favouriteToggled(meal))}
            onPress={() => router.push({ pathname: '/(tabs)/(home)/recipe/[mealId]', params: { mealId: meal.idMeal } })}
          />
        ))
      )}
      {favourites.persistenceError ? <Notice>Favourites could not be saved on this device. Try again from the Favourites tab.</Notice> : null}
    </Page>
  );
}

export function Details() {
  const { styles: s } = useThemeStyles(createStyles);
  const { mealId } = useLocalSearchParams<{ mealId: string }>();
  const query = useGetMealByIdQuery(mealId);
  const dispatch = useAppDispatch();
  const favourites = useAppSelector((state) => state.favourites);
  const userData = useAppSelector((state) => state.userData);

  useEffect(() => {
    const meal = query.data;
    if (!meal || userData.status !== 'ready') return;
    dispatch(recipeViewed({
      idMeal: meal.idMeal,
      strMeal: meal.strMeal,
      strMealThumb: meal.strMealThumb,
      category: meal.strCategory?.trim() || 'Uncategorized',
    }));
  }, [dispatch, query.data, userData.status]);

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
  const isFavourite = favourites.status === 'ready' && favourites.items.some((item) => item.idMeal === meal.idMeal);
  const favouriteRecipe: MealSummary = {
    idMeal: meal.idMeal,
    strMeal: meal.strMeal,
    strMealThumb: meal.strMealThumb,
    category: meal.strCategory?.trim() || 'Uncategorized',
  };
  const isInShoppingList = userData.shoppingGroups.some((group) => group.mealId === meal.idMeal);

  function handleAddIngredients() {
    if (userData.status !== 'ready' || !meal) return;
    if (!isInShoppingList) {
      if (!ingredients.length) return;
      dispatch(shoppingRecipeAdded({
        mealId: meal.idMeal,
        recipeName: meal.strMeal,
        items: ingredients.map(({ ingredient, quantity }, index) => ({
          id: `${meal.idMeal}-${index + 1}`,
          ingredient,
          quantity,
          checked: false,
        })),
      }));
    }
    router.navigate('/(tabs)/shopping-list');
  }

  return (
    <Page>
      <View style={s.detailsHeader}>
        <BackButton />
        <FavouriteButton active={isFavourite} disabled={favourites.status !== 'ready'} onPress={() => dispatch(favouriteToggled(favouriteRecipe))}/>
      </View>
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
      <Button title="Start cooking" icon="play" disabled={!meal.strInstructions?.trim()} onPress={() => router.push({ pathname: '/(tabs)/(home)/cook/[mealId]', params: { mealId: meal.idMeal } })}/>
      <Button title={isInShoppingList ? 'View shopping list' : 'Add ingredients to list'} icon="shopping-bag" disabled={userData.status !== 'ready' || (!ingredients.length && !isInShoppingList)} onPress={handleAddIngredients}/>
      {favourites.persistenceError ? <Notice>Favourites could not be saved on this device. Try again from the Favourites tab.</Notice> : null}
      {userData.status !== 'ready' ? <Notice>Your personal list is still loading. Actions are available when it is ready.</Notice> : null}
    </Page>
  );
}

function BackButton() {
  const { colors, styles: s } = useThemeStyles(createStyles);
  return (
    <Pressable accessibilityRole="button" onPress={() => router.back()} style={s.back}>
      <Feather name="arrow-left" size={20} color={colors.text} />
      <Text style={s.backText}>Back</Text>
    </Pressable>
  );
}

export function Favourites() {
  const { colors, styles: s } = useThemeStyles(createStyles);
  const dispatch = useAppDispatch();
  const userId = useAppSelector((state) => state.session.user?.id ?? null);
  const favourites = useAppSelector((state) => state.favourites);

  if (favourites.status === 'loading' || favourites.status === 'idle') {
    return <Page><Text style={s.title}>Favourites</Text><LoadingState message="Loading your favourites…"/></Page>;
  }

  if (favourites.status === 'error') {
    return <Page><Text style={s.title}>Favourites</Text><ErrorState title="Couldn’t load your favourites" message="Your saved recipes are still on this device. Check your storage and retry." onRetry={() => { if (userId !== null) void dispatch(loadFavouritesForUser(userId)); }}/></Page>;
  }

  async function retrySaving() {
    if (favourites.userId === null) return;
    try {
      await persistFavourites(favourites.userId, favourites.items);
      dispatch(favouritesPersistenceSucceeded(favourites.userId));
    } catch {
      // The persistence error remains visible so the user can retry again.
    }
  }

  return (
    <Page>
      <Text style={s.title}>Favourites</Text>
      {favourites.persistenceError ? <View style={s.storageWarning}><Text style={s.warningText}>Your latest changes could not be saved.</Text><Button title="Retry saving" disabled={false} icon="refresh-cw" onPress={() => { void retrySaving(); }}/></View> : null}
      {favourites.items.length === 0 ? (
        <View style={s.noResults}>
          <Empty icon="heart" title="No saved recipes yet" message="Tap the heart on a recipe to keep it close for later."/>
          <Link href="/(tabs)/(home)" asChild><Pressable accessibilityRole="button" style={s.clearButton}><Text style={s.clearButtonText}>Explore recipes</Text><Feather name="arrow-right" size={16} color={colors.primary}/></Pressable></Link>
        </View>
      ) : favourites.items.map((meal) => (
        <RecipeCard
          key={meal.idMeal}
          meal={meal}
          isFavourite
          onToggleFavourite={() => dispatch(favouriteToggled(meal))}
          onPress={() => router.push({ pathname: '/(tabs)/(home)/recipe/[mealId]', params: { mealId: meal.idMeal } })}
        />
      ))}
    </Page>
  );
}
export function Shopping() {
  const { colors, styles: s } = useThemeStyles(createStyles);
  const dispatch = useAppDispatch();
  const userId = useAppSelector((state) => state.session.user?.id ?? null);
  const userData = useAppSelector((state) => state.userData);

  if (userData.status === 'loading' || userData.status === 'idle') return <Page><Text style={s.title}>Shopping List</Text><LoadingState message="Loading your shopping list…"/></Page>;
  if (userData.status === 'error') return <Page><Text style={s.title}>Shopping List</Text><ErrorState title="Couldn’t load your shopping list" message="Your saved list is still on this device. Check storage and retry." onRetry={() => { if (userId !== null) void dispatch(loadUserData(userId)); }}/></Page>;

  return (
    <Page>
      <Text style={s.title}>Shopping List</Text>
      {userData.persistenceError ? <Notice>Your latest list changes could not be saved. Make another change to retry saving.</Notice> : null}
      {userData.shoppingGroups.length === 0 ? (
        <View style={s.noResults}>
          <Empty icon="shopping-bag" title="Your list is ready when you are" message="Open a recipe and tap “Add ingredients to list” to gather everything you need here."/>
          <Link href="/(tabs)/(home)" asChild><Pressable accessibilityRole="button" style={s.clearButton}><Text style={s.clearButtonText}>Explore recipes</Text><Feather name="arrow-right" size={16} color={colors.primary}/></Pressable></Link>
        </View>
      ) : userData.shoppingGroups.map((group) => (
        <View key={group.mealId} style={s.shoppingGroup}>
          <View style={s.groupHeading}>
            <Text style={s.groupTitle}>{group.recipeName}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${group.recipeName} from shopping list`} onPress={() => dispatch(shoppingRecipeRemoved(group.mealId))} style={s.removeGroup}><Feather name="trash-2" size={18} color={colors.primary}/></Pressable>
          </View>
          {group.items.map((item) => (
            <Pressable key={item.id} accessibilityRole="checkbox" accessibilityState={{ checked: item.checked }} onPress={() => dispatch(shoppingItemToggled({ mealId: group.mealId, itemId: item.id }))} style={s.shoppingRow}>
              <View style={[s.checkbox, item.checked && s.checkboxChecked]}>{item.checked ? <Feather name="check" size={17} color={colors.onPrimary}/> : null}</View>
              <View style={s.shoppingCopy}>
                <Text style={[s.shoppingIngredient, item.checked && s.shoppingChecked]}>{item.ingredient}</Text>
                {item.quantity ? <Text style={[s.shoppingQuantity, item.checked && s.shoppingChecked]}>{item.quantity}</Text> : null}
              </View>
            </Pressable>
          ))}
        </View>
      ))}
    </Page>
  );
}
export function Profile() {
  const { colors, styles: s } = useThemeStyles(createStyles);
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.session.user);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState('');
  const userId = user?.id ?? null;
  const userData = useAppSelector((state) => state.userData);

  if (!user) return <Redirect href="/" />;
  const initials = user.name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || user.username.slice(0, 2).toUpperCase();

  async function handleSignOut() {
    setSigningOut(true);
    setSignOutError('');
    try {
      await clearAccessToken();
      dispatch(sessionEnded());
      router.replace('/(auth)');
    } catch {
      setSignOutError('We could not clear this secure session. Try again.');
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <Page>
      <Text style={s.kicker}>YOUR RECIPE TRAIL</Text>
      <Text style={s.title}>Profile</Text>
      <View style={s.profileCard}>
        <View style={s.profileAvatar}><Text style={s.profileInitials}>{initials}</Text></View>
        <Text style={s.profileName}>{user.name}</Text>
        <Text style={s.profileUsername}>@{user.username}</Text>
        <View style={s.emailRow}><Feather name="mail" size={16} color={colors.muted}/><Text style={s.profileEmail}>{user.email}</Text></View>
      </View>
      <Text style={s.sectionTitle}>Cooking preferences</Text>
      <View style={s.preferenceCard}>
        <View style={s.preferenceIcon}><Feather name="sliders" size={19} color={colors.selectedText}/></View>
        <View style={s.preferenceCopy}><Text style={s.preferenceTitle}>Default Home category</Text><Text style={s.smallMuted}>Choose which recipes Home shows first.</Text></View>
      </View>
      {userData.status === 'error' ? <ErrorState title="Couldn’t load your preferences" message="Your saved cooking settings are still on this device. Retry to load them." onRetry={() => { if (userId !== null) void dispatch(loadUserData(userId)); }}/> : userData.status !== 'ready' ? <LoadingState message="Loading your cooking preferences…"/> : (
        <View style={s.preferenceChips}>
          {(['All', ...recipeCategories] as const).map((category) => {
            const selected = userData.defaultHomeCategory === category;
            return <Pressable key={category} accessibilityRole="button" accessibilityState={{ selected }} onPress={() => dispatch(defaultHomeCategoryChanged(category))} style={[s.chip, selected && s.chipSelected]}><Text style={[s.chipText, selected && s.chipTextSelected]}>{category}</Text></Pressable>;
          })}
        </View>
      )}
      <Text style={s.sectionTitle}>Recently viewed</Text>
      {userData.status === 'ready' ? (userData.recentlyViewed.length > 0 ? userData.recentlyViewed.map((meal) => <RecentRecipeRow key={meal.idMeal} meal={meal}/>) : <Empty icon="clock" title="Nothing here just yet" message="Recipes you open successfully will appear here."/>) : userData.status === 'error' ? <Notice>Recently viewed could not be loaded. Retry above to restore your saved history.</Notice> : <LoadingState message="Loading recently viewed…"/>}
      {signOutError ? <Text accessibilityRole="alert" style={s.signOutError}>{signOutError}</Text> : null}
      <Button title={signingOut ? 'Signing out…' : 'Sign out'} icon="log-out" disabled={signingOut} loading={signingOut} onPress={() => { void handleSignOut(); }}/>
    </Page>
  );
}

function RecentRecipeRow({ meal }: { meal: MealSummary }) {
  const { colors, styles: s } = useThemeStyles(createStyles);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Open ${meal.strMeal}`} onPress={() => router.push({ pathname: '/(tabs)/(home)/recipe/[mealId]', params: { mealId: meal.idMeal } })} style={s.recentRow}>
      <MealImage uri={meal.strMealThumb} variant="small" label={meal.strMeal}/>
      <View style={s.recentCopy}><Text style={s.recentTitle} numberOfLines={2}>{meal.strMeal}</Text><Text style={s.smallMuted}>{meal.category}</Text></View>
      <Feather name="chevron-right" size={19} color={colors.muted}/>
    </Pressable>
  );
}
const createStyles = (colors: Palette) => StyleSheet.create({
  intro:{gap:spacing.md,paddingTop:spacing.xl,marginBottom:spacing.md}, kicker:{color:colors.primary,fontSize:type.caption,fontWeight:'800',letterSpacing:1.3}, display:{color:colors.text,fontSize:type.display,fontWeight:'700',fontFamily:'serif'}, title:{color:colors.text,fontSize:type.title,fontWeight:'700',fontFamily:'serif'}, muted:{color:colors.muted,fontSize:type.body,lineHeight:24}, instructions:{color:colors.text,fontSize:type.body,lineHeight:26},
  registerLink:{minHeight:48,justifyContent:'center'}, link:{minHeight:52,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:4}, linkText:{color:colors.text,textAlign:'center',paddingVertical:12}, strong:{color:colors.primary,fontWeight:'800'}, preview:{marginTop:8,padding:spacing.md,backgroundColor:colors.surface,borderColor:colors.border,borderWidth:1,borderRadius:18,gap:8}, previewLabel:{color:colors.selectedText,fontSize:type.caption,fontWeight:'800',letterSpacing:1}, previewButton:{minHeight:48,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8,borderRadius:12,backgroundColor:colors.selected}, smallMuted:{color:colors.muted,fontSize:type.caption,lineHeight:18},
  homeHead:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:spacing.md}, avatar:{width:48,height:48,borderRadius:radii.pill,backgroundColor:colors.selected,alignItems:'center',justifyContent:'center'}, search:{minHeight:54,flexDirection:'row',alignItems:'center',gap:8,borderColor:colors.border,borderWidth:1,borderRadius:radii.md,backgroundColor:colors.surface,paddingHorizontal:spacing.md}, searchInput:{color:colors.text,fontSize:type.small,flex:1,minHeight:50},
  chips:{flexDirection:'row',gap:6}, homeChip:{flex:1,minWidth:0,alignItems:'center',paddingHorizontal:2}, chip:{minHeight:48,justifyContent:'center',paddingHorizontal:10,borderRadius:radii.pill,borderWidth:1,borderColor:colors.border,backgroundColor:colors.surface}, chipSelected:{backgroundColor:colors.selected,borderColor:colors.selected}, chipText:{color:colors.text,fontSize:type.caption,fontWeight:'700'}, chipTextSelected:{color:colors.selectedText}, clearSearch:{minHeight:48,flexDirection:'row',alignItems:'center',gap:spacing.xs,alignSelf:'flex-start',paddingHorizontal:spacing.xs}, clearSearchText:{color:colors.primary,fontSize:type.small,fontWeight:'700'}, noResults:{flex:1,justifyContent:'center',alignItems:'center'}, clearButton:{minHeight:48,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:spacing.sm,paddingHorizontal:spacing.md}, clearButtonText:{color:colors.primary,fontSize:type.body,fontWeight:'800'}, storageWarning:{gap:spacing.sm,padding:spacing.md,backgroundColor:colors.warning,borderRadius:radii.md}, warningText:{color:colors.primary,fontSize:type.small,lineHeight:20}, section:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:spacing.sm}, sectionTitle:{color:colors.text,fontSize:type.subtitle,fontWeight:'700',fontFamily:'serif'},
  preferenceChips:{flexDirection:'row',gap:8,flexWrap:'wrap'},recentRow:{minHeight:84,flexDirection:'row',alignItems:'center',gap:spacing.md,padding:spacing.sm,borderWidth:1,borderColor:colors.border,borderRadius:radii.md,backgroundColor:colors.surface},recentCopy:{flex:1,gap:4},recentTitle:{color:colors.text,fontSize:type.body,fontWeight:'700'},
  detailsHeader:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}, category:{alignSelf:'flex-start',color:colors.selectedText,backgroundColor:colors.selected,overflow:'hidden',paddingHorizontal:12,paddingVertical:6,borderRadius:radii.pill,fontSize:type.caption,fontWeight:'700'}, back:{minHeight:48,flexDirection:'row',alignItems:'center',gap:8}, backText:{color:colors.text,fontWeight:'700',fontSize:type.body}, ingredients:{backgroundColor:colors.surface,padding:spacing.md,borderColor:colors.border,borderWidth:1,borderRadius:radii.md,gap:spacing.md}, ingredient:{flexDirection:'row',alignItems:'center',gap:spacing.md,minHeight:32}, ingredientText:{color:colors.text,fontSize:type.body,fontWeight:'700'}, dot:{width:9,height:9,borderRadius:radii.pill,backgroundColor:colors.primary},shoppingGroup:{padding:spacing.md,backgroundColor:colors.surface,borderWidth:1,borderColor:colors.border,borderRadius:radii.lg,gap:spacing.xs},groupHeading:{minHeight:52,flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:spacing.sm},groupTitle:{flex:1,color:colors.text,fontSize:type.subtitle,fontFamily:'serif',fontWeight:'700'},removeGroup:{width:48,height:48,alignItems:'center',justifyContent:'center'},shoppingRow:{minHeight:60,flexDirection:'row',alignItems:'center',gap:spacing.md},checkbox:{width:26,height:26,borderWidth:1.5,borderColor:colors.border,borderRadius:7,alignItems:'center',justifyContent:'center'},checkboxChecked:{backgroundColor:colors.primary,borderColor:colors.primary},shoppingCopy:{flex:1,gap:2},shoppingIngredient:{color:colors.text,fontSize:type.body,fontWeight:'700'},shoppingQuantity:{color:colors.muted,fontSize:type.small},shoppingChecked:{color:colors.muted,textDecorationLine:'line-through'},account:{flexDirection:'row',alignItems:'center',gap:spacing.md,padding:spacing.md,backgroundColor:colors.surface,borderColor:colors.border,borderWidth:1,borderRadius:radii.lg},profileCard:{alignItems:'center',padding:spacing.lg,backgroundColor:colors.surface,borderRadius:radii.lg,borderWidth:1,borderColor:colors.border,gap:spacing.sm},profileAvatar:{width:84,height:84,borderRadius:radii.pill,alignItems:'center',justifyContent:'center',backgroundColor:colors.selected,marginBottom:spacing.xs},profileInitials:{color:colors.selectedText,fontSize:27,fontWeight:'800'},profileName:{color:colors.text,fontFamily:'serif',fontSize:type.title,fontWeight:'700',textAlign:'center'},profileUsername:{color:colors.selectedText,fontSize:type.small,fontWeight:'700'},emailRow:{flexDirection:'row',alignItems:'center',gap:spacing.sm,marginTop:spacing.xs},profileEmail:{color:colors.muted,fontSize:type.small},preferenceCard:{flexDirection:'row',alignItems:'center',gap:spacing.md,padding:spacing.md,backgroundColor:colors.surface,borderRadius:radii.md,borderWidth:1,borderColor:colors.border},preferenceIcon:{width:44,height:44,borderRadius:radii.pill,alignItems:'center',justifyContent:'center',backgroundColor:colors.selected},preferenceCopy:{flex:1,gap:3},preferenceTitle:{color:colors.text,fontWeight:'700',fontSize:type.body},signOutError:{color:colors.primary,fontSize:type.small,lineHeight:20}
});
