import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';
import { store } from '../store/store';
import { colors } from '../theme/tokens';
export default function RootLayout(){return <Provider store={store}><StatusBar style="dark"/><Stack screenOptions={{headerShown:false,contentStyle:{backgroundColor:colors.background}}}><Stack.Screen name="(auth)"/><Stack.Screen name="(tabs)"/></Stack></Provider>}
