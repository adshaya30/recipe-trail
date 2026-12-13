import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { AnimatedRecipeLogo } from '../../components/AnimatedRecipeLogo';
import { Page } from '../../components/Page';
import { ErrorState, LoadingState } from '../../components/Shared';
import { useGetMealByIdQuery } from '../../services/mealApi';
import { type Palette, radii, spacing, type } from '../../theme/tokens';
import { useThemeStyles } from '../../theme/ThemeProvider';
import { cookingStepPhotos, cookingStepTitles } from './stepPhotos';

const finishAnimationMs = 4000;

export function splitCookingInstructions(instructions: string | null | undefined): string[] {
  const original = instructions?.trim();
  if (!original) return [];
  const paragraphs = original.split(/\r?\n\s*\r?\n+/).filter(Boolean);
  const steps = paragraphs.flatMap((paragraph) => paragraph.split(/(?=\r?\n[\t ]*(?:(?:step\s*)?\d+[.)]?\s+))/i)).map((step) => step.trim()).filter(Boolean);
  return steps.length > 1 ? steps : original.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
}

export function Cooking() {
  const { colors, styles } = useThemeStyles(createStyles);
  const { mealId } = useLocalSearchParams<{ mealId: string }>();
  const query = useGetMealByIdQuery(mealId);
  const [progressState, setProgressState] = useState({ mealId, stepIndex: 0 });
  const [showFinish, setShowFinish] = useState(false);
  const returnToRecipe = useCallback(() => {
    router.replace({ pathname: '/(tabs)/(home)/recipe/[mealId]', params: { mealId } });
  }, [mealId]);

  useEffect(() => {
    if (!showFinish) return;
    const timeout = setTimeout(returnToRecipe, finishAnimationMs);
    return () => clearTimeout(timeout);
  }, [showFinish, returnToRecipe]);
  const stepIndex = progressState.mealId === mealId ? progressState.stepIndex : 0;
  const steps = useMemo(() => splitCookingInstructions(query.data?.strInstructions), [query.data?.strInstructions]);

  if (query.isLoading) return <Page><LoadingState message="Preparing your cooking steps…"/></Page>;
  if (query.isError && !query.data) return <Page><ErrorState title="Couldn’t load this recipe" message="Check your connection, then try again." onRetry={() => { void query.refetch(); }}/></Page>;
  const meal = query.data;
  if (!meal) return <Page><Text style={styles.title}>Recipe not found</Text><Text style={styles.body}>This meal is no longer available.</Text><Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.navigationButton}><Feather name="arrow-left" size={18} color={colors.text}/><Text style={styles.navigationText}>Back to recipe</Text></Pressable></Page>;

  const stepCount = steps.length;
  const safeStepIndex = Math.min(stepIndex, Math.max(stepCount - 1, 0));
  const photos = cookingStepPhotos[meal.idMeal];
  const photo = photos?.length === stepCount ? photos[safeStepIndex] : undefined;
  const photoSize = photo ? Image.resolveAssetSource(photo) : undefined;
  const photoWidth = photoSize?.width && photoSize.height ? 184 * photoSize.width / photoSize.height : 240;
  const stepTitle = photo ? cookingStepTitles[meal.idMeal]?.[safeStepIndex] : undefined;
  const step = steps[safeStepIndex]
    ?.replace(/^(?:step\s*)?\d+[.)]\s*/i, '')
    .split(/\r?\n/)
    .filter((line) => !/^Look at this delicious waterzooi recipe!/i.test(line.trim()))
    .join(' ');
  const actions = step?.split(/;\s*|(?<=[.!?])\s+(?=[A-Z])/).filter(Boolean) ?? [];
  const progress = stepCount ? (safeStepIndex + 1) / stepCount : 0;
  const isLastStep = safeStepIndex >= stepCount - 1;
  const controls = (
      <View style={styles.controls}>
        <Pressable accessibilityRole="button" accessibilityState={{ disabled: safeStepIndex === 0 }} disabled={safeStepIndex === 0} onPress={() => setProgressState({ mealId, stepIndex: Math.max(stepIndex - 1, 0) })} style={[styles.navigationButton, safeStepIndex === 0 && styles.disabled]}>
          <Feather name="arrow-left" size={18} color={colors.text}/><Text style={styles.navigationText}>Back</Text>
        </Pressable>
        <Pressable accessibilityRole="button" disabled={!stepCount || showFinish} onPress={() => isLastStep ? setShowFinish(true) : setProgressState({ mealId, stepIndex: Math.min(stepIndex + 1, stepCount - 1) })} style={[styles.nextButton, !stepCount && styles.disabled]}>
          <Text style={styles.nextText}>{isLastStep ? 'Finish' : 'Next step'}</Text><Feather name={isLastStep ? 'check' : 'arrow-right'} size={18} color={colors.onPrimary}/>
        </Pressable>
      </View>
  );

  return (
    <Page key={safeStepIndex} footer={controls}>
      {showFinish && (
        <Modal animationType="fade" onRequestClose={returnToRecipe}>
          <View style={styles.completion} accessibilityViewIsModal>
            <AnimatedRecipeLogo size={200} />
          </View>
        </Modal>
      )}
      <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.backLink}>
        <Feather name="arrow-left" size={19} color={colors.primary}/><Text style={styles.backText}>Back to recipe</Text>
      </Pressable>
      <Text style={styles.title}>{meal.strMeal}</Text>
      <View style={styles.progressHeader}>
        <Text style={styles.stepCount}>{stepCount ? `Step ${safeStepIndex + 1} of ${stepCount}` : 'No steps available'}</Text>
      </View>
      <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: stepCount, now: stepCount ? safeStepIndex + 1 : 0 }} style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` }]}/>
      </View>
      {photo && <Image source={photo} style={[styles.stepImage, { width: photoWidth }]} resizeMode="contain"
        accessibilityLabel={stepTitle ?? `Step ${safeStepIndex + 1} photo for ${meal.strMeal}`}/>}
      {stepTitle && <Text style={styles.stepTitle}>{stepTitle}</Text>}
      <View style={styles.actions}>
        {actions.length > 1 ? actions.map((action, index) => (
          <View key={index} style={styles.actionRow}>
            <Text style={styles.instructionText}>•</Text>
            <Text style={styles.instructionText}>{action}</Text>
          </View>
        )) : (
          <Text style={styles.instructionText}>{step ?? 'This recipe has no written cooking instructions.'}</Text>
        )}
      </View>
    </Page>
  );
}

const createStyles = (colors: Palette) => StyleSheet.create({
  completion: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  backLink: { minHeight: 48, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  backText: { color: colors.primary, fontSize: type.small, fontWeight: '800' },
  title: { color: colors.text, fontFamily: 'serif', fontSize: type.title, fontWeight: '700' },
  body: { color: colors.muted, fontSize: type.body, lineHeight: 24 },
  progressHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stepCount: { color: colors.text, fontSize: type.body, fontWeight: '800' },
  progressTrack: { height: 10, borderRadius: radii.pill, backgroundColor: colors.border, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: radii.pill, backgroundColor: colors.primary },
  stepImage: { maxWidth: '100%', height: 184, alignSelf: 'center', borderRadius: radii.lg },
  stepTitle: { color: colors.text, fontFamily: 'serif', fontSize: type.subtitle, fontWeight: '700' },
  actions: { gap: spacing.sm },
  actionRow: { flexDirection: 'row', gap: spacing.sm },
  instructionText: { flexShrink: 1, color: colors.text, fontSize: type.body, lineHeight: 24 },
  controls: { flexDirection: 'row', gap: spacing.sm },
  navigationButton: { flex: 1, minHeight: 52, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: radii.md, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  navigationText: { color: colors.text, fontSize: type.body, fontWeight: '800' },
  nextButton: { flex: 1.4, minHeight: 52, paddingHorizontal: spacing.md, borderRadius: radii.md, backgroundColor: colors.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  nextText: { color: colors.onPrimary, fontSize: type.body, fontWeight: '800' },
  disabled: { opacity: 0.5 },
});
