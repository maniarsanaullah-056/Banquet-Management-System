import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { createAppTheme } from '../theme/theme';
import { storage, STORAGE_KEYS } from '../services/localStorage';

const ThemeModeContext = createContext({ mode: 'light', toggleMode: () => {}, setMode: () => {} });

export function ThemeModeProvider({ children }) {
  const [mode, setMode] = useState(() => {
    const settings = storage.get(STORAGE_KEYS.SETTINGS, {});
    return settings?.themeMode === 'dark' ? 'dark' : 'light';
  });

  useEffect(() => {
    const settings = storage.get(STORAGE_KEYS.SETTINGS, {});
    storage.set(STORAGE_KEYS.SETTINGS, { ...settings, themeMode: mode });
  }, [mode]);

  const value = useMemo(
    () => ({
      mode,
      setMode,
      toggleMode: () => setMode((m) => (m === 'light' ? 'dark' : 'light')),
    }),
    [mode]
  );

  const theme = useMemo(() => createAppTheme(mode), [mode]);

  return (
    <ThemeModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeModeContext.Provider>
  );
}

export const useThemeMode = () => useContext(ThemeModeContext);
