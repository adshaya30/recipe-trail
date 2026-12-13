import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { spacing } from '../theme/tokens';

export function AnimatedRecipeLogo() {
  return (
    <View style={styles.container}>
      <Image
        source={require('../../assets/branding/recipe-trail-steam-logo.gif')}
        style={styles.image}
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
  image: {
    width: 116,
    height: 116,
  },
});
