import React, { useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { Image, StyleSheet, View } from 'react-native';
import { colors, radii } from '../theme/tokens';

type Props = { uri: string | null; variant?: 'card' | 'detail'; label: string };

export function MealImage({ uri, variant = 'card', label }: Props) {
  const [failed, setFailed] = useState(!uri);
  const imageStyle = [styles.image, variant === 'detail' && styles.detail];

  if (!uri || failed) {
    return (
      <View style={[styles.placeholder, variant === 'detail' && styles.detail]} accessibilityLabel={label}>
        <Feather name="image" size={32} color={colors.primary} />
        <View style={styles.placeholderMark} />
      </View>
    );
  }

  return <Image source={{ uri }} style={imageStyle} resizeMode="cover" accessibilityLabel={label} onError={() => setFailed(true)} />;
}

const styles = StyleSheet.create({
  image: { width: '100%', height: 156, backgroundColor: colors.accent },
  detail: { height: 230, borderRadius: radii.lg },
  placeholder: { width: '100%', height: 156, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', gap: 6, overflow: 'hidden' },
  placeholderMark: { position: 'absolute', width: 94, height: 94, borderRadius: 48, borderWidth: 1, borderColor: colors.primary, opacity: 0.16 },
});
