import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { spacing } from '../theme/tokens';

export function AnimatedRecipeLogo({ compact = false, size = compact ? 68 : 116 }: { compact?: boolean; size?: number }) {
  return (
    <View style={compact ? undefined : styles.container}>
      <Image
        source={require('../../assets/branding/recipe-trail-steam-logo.gif')}
        style={{ width: size, height: size }}
        contentFit="contain"
        autoplay
        alt="Animated Recipe Trail logo"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
});
