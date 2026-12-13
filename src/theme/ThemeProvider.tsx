import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';
import { colors as lightColors, darkColors, type Palette } from './tokens';

type Mode = 'light' | 'dark';
const storageKey = 'recipe-trail:appearance';
const ThemeContext = createContext({ colors: lightColors, mode: 'light' as Mode, toggle: () => {} });

export function ThemeProvider({ children }: PropsWithChildren) {
  const [mode, setMode] = useState<Mode>('light');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    void AsyncStorage.getItem(storageKey).then((saved) => {
      if (!active) return;
      if (saved === 'dark') setMode(saved);
    }).catch(() => undefined).finally(() => {
      if (active) setLoaded(true);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (loaded) void AsyncStorage.setItem(storageKey, mode).catch(() => undefined);
  }, [loaded, mode]);

  const value = useMemo(() => ({
    mode,
    colors: mode === 'dark' ? darkColors : lightColors,
    toggle: () => { if (loaded) setMode((current) => current === 'light' ? 'dark' : 'light'); },
  }), [loaded, mode]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme() {
  return useContext(ThemeContext);
}

export function useThemeStyles<T>(createStyles: (colors: Palette) => T) {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme.colors), [createStyles, theme.colors]);
  return { ...theme, styles };
}
