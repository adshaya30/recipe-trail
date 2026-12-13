import { Stack } from 'expo-router';
import { useAppTheme } from '../../../theme/ThemeProvider';
export default function Layout(){const { colors }=useAppTheme();return <Stack screenOptions={{headerShown:false,contentStyle:{backgroundColor:colors.background}}}/>}
