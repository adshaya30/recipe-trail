import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';
import { store } from '../store/store';
import { ThemeProvider, useAppTheme } from '../theme/ThemeProvider';
import { FavouritesPersistence } from '../features/favourites/FavouritesPersistence';
import { UserDataPersistence } from '../features/userData/UserDataPersistence';

function AppNavigator() {
  const { colors, mode } = useAppTheme();
  return (
    <>
      <FavouritesPersistence />
      <UserDataPersistence />
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return <Provider store={store}><ThemeProvider><AppNavigator /></ThemeProvider></Provider>;
}
