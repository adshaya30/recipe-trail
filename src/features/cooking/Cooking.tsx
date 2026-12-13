import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Page } from '../../components/Page';
import { ErrorState, LoadingState } from '../../components/Shared';
import { useGetMealByIdQuery } from '../../services/mealApi';
import { colors, radii, spacing, type } from '../../theme/tokens';
import { cookingStepPhotos } from './stepPhotos';

export function splitCookingInstructions(instructions: string | null | undefined): string[] {
  const original = instructions?.trim();
  if (!original) return [];
  const paragraphs = original.split(/\r?\n\s*\r?\n+/).filter(Boolean);
  const steps = paragraphs.flatMap((paragraph) => paragraph.split(/(?=\r?\n[\t ]*(?:(?:step\s*)?\d+[.)]?\s+))/i)).map((step) => step.trim()).filter(Boolean);
  return steps.length > 1 ? steps : [original];
}

export function Cooking() {
  const { mealId } = useLocalSearchParams<{ mealId: string }>();
  const query = useGetMealByIdQuery(mealId);
  const [progressState, setProgressState] = useState({ mealId, stepIndex: 0 });
  const stepIndex = progressState.mealId === mealId ? progressState.stepIndex : 0;
  const steps = useMemo(() => splitCookingInstructions(query.data?.strInstructions), [query.data?.strInstructions]);

  if (query.isLoading) return <Page><LoadingState message="Preparing your cooking steps…"/></Page>;
  if (query.isError && !query.data) return <Page><ErrorState title="Couldn’t load this recipe" message="Check your connection, then try again." onRetry={() => { void query.refetch(); }}/></Page>;
  const meal = query.data;
  if (!meal) return <Page><Text style={styles.title}>Recipe not found</Text><Text style={styles.body}>This meal is no longer available.</Text><Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.navigationButton}><Feather name="arrow-left" size={18} color={colors.text}/><Text style={styles.navigationText}>Back to recipe</Text></Pressable></Page>;

  const stepCount = steps.length;
  const safeStepIndex = Math.min(stepIndex, Math.max(stepCount - 1, 0));
  const photo = cookingStepPhotos[meal.idMeal]?.[safeStepIndex + 1];
  const progress = stepCount ? (safeStepIndex + 1) / stepCount : 0;
  const isLastStep = safeStepIndex >= stepCount - 1;

  return (
    <Page>
      <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.backLink}>
        <Feather name="arrow-left" size={19} color={colors.primary}/><Text style={styles.backText}>Back to recipe</Text>
      </Pressable>
      <Text style={styles.eyebrow}>GUIDED COOKING</Text>
      <Text style={styles.title}>{meal.strMeal}</Text>
      <View style={styles.progressHeader}>
        <Text style={styles.stepCount}>{stepCount ? `Step ${safeStepIndex + 1} of ${stepCount}` : 'No steps available'}</Text>
        <Text style={styles.progressPercent}>{Math.round(progress * 100)}%</Text>
      </View>
      <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: stepCount, now: stepCount ? safeStepIndex + 1 : 0 }} style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` }]}/>
      </View>
      {photo ? <Image source={photo} style={styles.stepImage} resizeMode="cover" accessibilityLabel={`Step ${safeStepIndex + 1} photo for ${meal.strMeal}`}/> : null}
      <View style={styles.instructionCard}>
        <View style={styles.stepIcon}><Feather name="coffee" size={22} color={colors.primary}/></View>
        <Text style={styles.instructionText}>{steps[safeStepIndex] ?? 'This recipe has no written cooking instructions.'}</Text>
      </View>
      <View style={styles.controls}>
        <Pressable accessibilityRole="button" accessibilityState={{ disabled: safeStepIndex === 0 }} disabled={safeStepIndex === 0} onPress={() => setProgressState({ mealId, stepIndex: Math.max(stepIndex - 1, 0) })} style={[styles.navigationButton, safeStepIndex === 0 && styles.disabled]}>
          <Feather name="arrow-left" size={18} color={colors.text}/><Text style={styles.navigationText}>Back</Text>
        </Pressable>
        <Pressable accessibilityRole="button" disabled={!stepCount} onPress={() => isLastStep ? router.replace({ pathname: '/(tabs)/(home)/recipe/[mealId]', params: { mealId } }) : setProgressState({ mealId, stepIndex: Math.min(stepIndex + 1, stepCount - 1) })} style={[styles.nextButton, !stepCount && styles.disabled]}>
          <Text style={styles.nextText}>{isLastStep ? 'Finish' : 'Next step'}</Text><Feather name={isLastStep ? 'check' : 'arrow-right'} size={18} color={colors.surface}/>
        </Pressable>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  backLink: { minHeight: 48, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  backText: { color: colors.primary, fontSize: type.small, fontWeight: '800' },
  eyebrow: { color: colors.selectedText, fontSize: type.caption, fontWeight: '800', letterSpacing: 1.2 },
  title: { color: colors.text, fontFamily: 'serif', fontSize: type.title, fontWeight: '700' },
  body: { color: colors.muted, fontSize: type.body, lineHeight: 24 },
  progressHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stepCount: { color: colors.text, fontSize: type.body, fontWeight: '800' },
  progressPercent: { color: colors.selectedText, fontSize: type.small, fontWeight: '800' },
  progressTrack: { height: 10, borderRadius: radii.pill, backgroundColor: colors.border, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: radii.pill, backgroundColor: colors.primary },
  stepImage: { width: '100%', height: 220, borderRadius: radii.lg, backgroundColor: colors.accent },
  instructionCard: { minHeight: 260, padding: spacing.lg, gap: spacing.lg, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, backgroundColor: colors.surface },
  stepIcon: { width: 48, height: 48, borderRadius: radii.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.selected },
  instructionText: { color: colors.text, fontSize: type.subtitle, lineHeight: 30 },
  controls: { flexDirection: 'row', gap: spacing.sm },
  navigationButton: { flex: 1, minHeight: 52, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: radii.md, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  navigationText: { color: colors.text, fontSize: type.body, fontWeight: '800' },
  nextButton: { flex: 1.4, minHeight: 52, paddingHorizontal: spacing.md, borderRadius: radii.md, backgroundColor: colors.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  nextText: { color: colors.surface, fontSize: type.body, fontWeight: '800' },
  disabled: { opacity: 0.5 },
});
