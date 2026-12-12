import { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '../theme/tokens';
export function Page({children}:PropsWithChildren) { return <SafeAreaView style={s.safe} edges={['top','left','right']}><ScrollView contentContainerStyle={s.scroll}><View style={s.content}>{children}</View></ScrollView></SafeAreaView>; }
const s=StyleSheet.create({safe:{flex:1,backgroundColor:colors.background},scroll:{flexGrow:1},content:{width:'100%',maxWidth:560,alignSelf:'center',padding:spacing.lg,gap:spacing.md,flexGrow:1}});
