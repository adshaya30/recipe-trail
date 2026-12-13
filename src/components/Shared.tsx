import { AnimatedRecipeLogo } from './AnimatedRecipeLogo';
import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { MealSummary } from '../services/mealApi';
import { MealImage } from './MealImage';
import { type Palette, radii, spacing, type } from '../theme/tokens';
import { useThemeStyles } from '../theme/ThemeProvider';
const brandLogoSize = 84;

export function Brand() {
  const { styles: s } = useThemeStyles(createStyles);

  return (
    <View style={s.brand}>
      <AnimatedRecipeLogo compact size={brandLogoSize} />
      <Text accessibilityRole="header" style={s.brandText}>Recipe Trail</Text>
    </View>
  );
}
export function Field({label,...props}:TextInputProps & {label:string}){const { colors, styles: s } = useThemeStyles(createStyles); return <View style={s.field}><Text style={s.label}>{label}</Text><TextInput {...props} placeholderTextColor={colors.muted} style={s.input} autoCapitalize={props.autoCapitalize??'none'}/></View>}
export function Button({title,icon,disabled=true,loading=false,onPress}:{title:string;icon?:keyof typeof Feather.glyphMap;disabled?:boolean;loading?:boolean;onPress?:()=>void}){const { colors, styles: s } = useThemeStyles(createStyles); const unavailable=disabled||loading;return <Pressable accessibilityRole="button" accessibilityState={{disabled:unavailable,busy:loading}} disabled={unavailable} onPress={onPress} style={[s.button,unavailable&&s.dim]}>{loading&&<ActivityIndicator color={colors.onPrimary}/>}<Text style={s.buttonText}>{title}</Text>{icon&&!loading&&<Feather name={icon} size={17} color={colors.onPrimary}/>}</Pressable>}
export function Notice({children}:{children:string}){const { colors, styles: s } = useThemeStyles(createStyles); return <View style={s.notice}><Feather name="info" size={15} color={colors.muted}/><Text style={s.noticeText}>{children}</Text></View>}
export function RecipeCard({meal,onPress,isFavourite=false,favouriteDisabled=false,onToggleFavourite}:{meal:MealSummary;onPress:()=>void;isFavourite?:boolean;favouriteDisabled?:boolean;onToggleFavourite?:()=>void}){const { colors, styles: s } = useThemeStyles(createStyles); return <View style={s.card}><Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={'Open recipe '+meal.strMeal}><MealImage uri={meal.strMealThumb} label={meal.strMeal}/><View style={s.cardBody}><Text style={s.category}>{meal.category}</Text><Text style={s.cardTitle}>{meal.strMeal}</Text></View></Pressable>{onToggleFavourite&&<Pressable accessibilityRole="button" accessibilityLabel={isFavourite?'Remove '+meal.strMeal+' from favourites':'Add '+meal.strMeal+' to favourites'} accessibilityState={{disabled:favouriteDisabled,selected:isFavourite}} disabled={favouriteDisabled} onPress={onToggleFavourite} style={[s.favouriteButton,favouriteDisabled&&s.dim]}><FavouriteIcon active={isFavourite} colors={colors}/></Pressable>}</View>}
export function FavouriteButton({active,disabled,onPress}:{active:boolean;disabled:boolean;onPress:()=>void}){const { colors, styles: s } = useThemeStyles(createStyles); return <Pressable accessibilityRole="button" accessibilityLabel={active?'Remove from favourites':'Add to favourites'} accessibilityState={{disabled,selected:active}} disabled={disabled} onPress={onPress} style={[s.favouriteAction,disabled&&s.dim]}><FavouriteIcon active={active} colors={colors}/></Pressable>}
function FavouriteIcon({ active, colors }: { active: boolean; colors: Palette }) {
  if (!active) return <Feather name="heart" size={22} color={colors.text}/>;
  return <Image source={require('../../assets/icons/filled-feather-heart.png')}
    style={heartMaskStyle} tintColor={colors.favourite} contentFit="contain" accessible={false}/>;
}

const heartMaskStyle = { width: 22, height: 22 };

export function Empty({icon,title,message}:{icon:'heart'|'shopping-bag'|'clock';title:string;message:string}){const { colors, styles: s } = useThemeStyles(createStyles); return <View style={s.empty}><View style={s.emptyIcon}><Feather name={icon} size={25} color={colors.primary}/></View><Text style={s.cardTitle}>{title}</Text><Text style={s.muted}>{message}</Text></View>}
export function LoadingState({message}:{message:string}){const { colors, styles: s } = useThemeStyles(createStyles); return <View style={s.status}><ActivityIndicator size="large" color={colors.primary}/><Text style={s.muted}>{message}</Text></View>}
export function ErrorState({message,onRetry,title="Couldn’t load recipes"}:{message:string;onRetry:()=>void;title?:string}){const { colors, styles: s } = useThemeStyles(createStyles); return <View style={s.status}><Feather name="wifi-off" size={27} color={colors.primary}/><Text style={s.statusTitle}>{title}</Text><Text style={s.muted}>{message}</Text><Button title="Retry" icon="refresh-cw" disabled={false} onPress={onRetry}/></View>}
const createStyles = (colors: Palette) => StyleSheet.create({
 brand: { flexDirection: 'row', alignItems: 'center', gap: 4 },
 brandText: { flex: 1, marginStart: -10, top: 13, color: colors.text, fontSize: type.subtitle, fontWeight: '800' },
 field:{gap:4},label:{color:colors.text,fontSize:type.small,fontWeight:'700'},input:{minHeight:52,borderWidth:1,borderColor:colors.border,borderRadius:radii.md,backgroundColor:colors.surface,paddingHorizontal:spacing.md,color:colors.text,fontSize:type.body},
 button:{minHeight:52,paddingHorizontal:spacing.lg,borderRadius:radii.md,backgroundColor:colors.primary,alignItems:'center',justifyContent:'center',flexDirection:'row',gap:8},dim:{opacity:.55},buttonText:{color:colors.onPrimary,fontWeight:'800',fontSize:type.body},
 notice:{flexDirection:'row',alignItems:'center',gap:8,paddingVertical:8},noticeText:{color:colors.muted,fontSize:type.small,flex:1,lineHeight:20},
 card:{backgroundColor:colors.surface,borderColor:colors.border,borderWidth:1,borderRadius:radii.lg,overflow:'hidden'},cardBody:{padding:spacing.md,paddingRight:60,gap:8},category:{alignSelf:'flex-start',color:colors.selectedText,backgroundColor:colors.selected,overflow:'hidden',paddingHorizontal:12,paddingVertical:6,borderRadius:radii.pill,fontSize:type.caption,fontWeight:'700'},cardTitle:{color:colors.text,fontSize:type.subtitle,fontWeight:'700',fontFamily:'serif'},favouriteButton:{position:'absolute',bottom:8,right:8,width:48,height:48,alignItems:'center',justifyContent:'center'},favouriteAction:{width:48,height:48,alignItems:'center',justifyContent:'center'},muted:{color:colors.muted,fontSize:type.small,lineHeight:20},empty:{flex:1,minHeight:250,alignItems:'center',justifyContent:'center',padding:spacing.xl,gap:spacing.md},emptyIcon:{width:64,height:64,backgroundColor:colors.selected,borderRadius:radii.pill,alignItems:'center',justifyContent:'center'},status:{flex:1,minHeight:260,alignItems:'center',justifyContent:'center',padding:spacing.xl,gap:spacing.md},statusTitle:{color:colors.text,fontSize:type.subtitle,fontWeight:'700',fontFamily:'serif',textAlign:'center'}
});
