import React, { useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { Image, StyleSheet, View } from 'react-native';
import { type Palette, radii } from '../theme/tokens';
import { useThemeStyles } from '../theme/ThemeProvider';
import { normalizeMealImageUrl } from '../services/mealApi';

type Props = { uri: string | null; variant?: 'card' | 'detail' | 'small'; label: string };

export function MealImage({ uri, variant = 'card', label }: Props) {
  const { colors, styles } = useThemeStyles(createStyles);
  const imageUri = normalizeMealImageUrl(uri);
  const [failedUri, setFailedUri] = useState<string | null>(null);
  const imageStyle = [styles.image, variant === 'detail' && styles.detail, variant === 'small' && styles.small];

  if (!imageUri || failedUri === imageUri) {
    return (
      <View style={[styles.placeholder, variant === 'detail' && styles.detail, variant === 'small' && styles.small]} accessibilityLabel={label}>
        <Feather name="image" size={variant === 'small' ? 20 : 32} color={colors.primary} />
        <View style={styles.placeholderMark} />
      </View>
    );
  }

  return <Image source={{ uri: imageUri }} style={imageStyle} resizeMode="cover" accessibilityLabel={label} onLoad={() => setFailedUri(null)} onError={() => setFailedUri(imageUri)} />;
}

const createStyles = (colors: Palette) => StyleSheet.create({
  image: { width: '100%', height: 156, backgroundColor: colors.accent },
  detail: { height: 230, borderRadius: radii.lg },
  small: { width: 68, height: 68, borderRadius: radii.md },
  placeholder: { width: '100%', height: 156, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', gap: 6, overflow: 'hidden' },
  placeholderMark: { position: 'absolute', width: 94, height: 94, borderRadius: 48, borderWidth: 1, borderColor: colors.primary, opacity: 0.16 },
});
