import { alpha, createTheme, responsiveFontSizes } from '@mui/material/styles';

const burgundy = {
  main: '#7A1F3D',
  light: '#A44A64',
  dark: '#5A1630',
  contrastText: '#FFFFFF',
};

const gold = {
  main: '#C8A96A',
  light: '#DCC48F',
  dark: '#A8894E',
  contrastText: '#1A1A1A',
};

const getDesignTokens = (mode) => {
  const isDark = mode === 'dark';
  return {
    palette: {
      mode,
      primary: burgundy,
      secondary: gold,
      background: {
        default: isDark ? '#151318' : '#F7F3EE',
        paper: isDark ? '#211D25' : '#FFFDF9',
      },
      text: {
        primary: isDark ? '#F5F2EE' : '#1F1F1F',
        secondary: isDark ? '#B9B6B1' : '#5F5A57',
      },
      divider: isDark ? alpha('#FFFFFF', 0.1) : alpha('#7A1F3D', 0.12),
      success: { main: '#2E7D5B' },
      warning: { main: '#D89B2B' },
      error: { main: '#D9534F' },
      info: { main: '#4A7FA7' },
    },
    shape: {
      borderRadius: 14,
    },
    typography: {
      fontFamily: '"Inter", "Segoe UI", "Roboto", "Helvetica", "Arial", sans-serif',
      h1: { fontFamily: '"Playfair Display", "Georgia", "Times New Roman", serif', fontWeight: 700, letterSpacing: '-0.02em' },
      h2: { fontFamily: '"Playfair Display", "Georgia", "Times New Roman", serif', fontWeight: 700, letterSpacing: '-0.01em' },
      h3: { fontFamily: '"Playfair Display", "Georgia", "Times New Roman", serif', fontWeight: 700 },
      h4: { fontFamily: '"Playfair Display", "Georgia", "Times New Roman", serif', fontWeight: 700 },
      h5: { fontFamily: '"Playfair Display", "Georgia", "Times New Roman", serif', fontWeight: 600 },
      h6: { fontWeight: 700 },
      subtitle1: { fontWeight: 600 },
      button: { fontWeight: 600, textTransform: 'none', letterSpacing: '0.01em' },
    },
    shadows: isDark
      ? [
          'none',
          '0 2px 8px rgba(0,0,0,0.25)',
          '0 4px 16px rgba(0,0,0,0.28)',
          '0 8px 24px rgba(0,0,0,0.30)',
          ...Array(21).fill('0 12px 32px rgba(0,0,0,0.32)'),
        ]
      : [
          'none',
          '0 2px 8px rgba(31, 20, 16, 0.06)',
          '0 6px 18px rgba(31, 20, 16, 0.08)',
          '0 10px 28px rgba(31, 20, 16, 0.10)',
          ...Array(21).fill('0 14px 36px rgba(31, 20, 16, 0.12)'),
        ],
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundImage: isDark
              ? 'radial-gradient(circle at top right, rgba(200,169,106,0.08), transparent 35%)'
              : 'radial-gradient(circle at top right, rgba(200,169,106,0.18), transparent 30%)',
            minHeight: '100vh',
          },
          ':focus-visible': { outline: `2px solid ${isDark ? gold.light : burgundy.main}`, outlineOffset: 3 },
          '@media (prefers-reduced-motion: reduce)': {
            '*, *::before, *::after': { transitionDuration: '0.01ms !important', scrollBehavior: 'auto !important' },
          },
          '::selection': {
            backgroundColor: alpha(burgundy.main, 0.25),
          },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            borderRadius: 11,
            paddingInline: 18,
            paddingBlock: 10,
          },
          containedPrimary: {
            backgroundColor: isDark ? '#963C5C' : burgundy.main,
            '&:hover': { backgroundColor: isDark ? '#80314D' : burgundy.dark },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 20,
            border: `1px solid ${isDark ? alpha('#fff', 0.12) : alpha('#7A1F3D', 0.10)}`,
            backgroundImage: 'none',
          },
        },
      },
      MuiDialog: {
        styleOverrides: { paper: { borderRadius: 22, border: `1px solid ${isDark ? alpha('#fff', 0.12) : alpha(burgundy.main, 0.12)}` } },
      },
      MuiPaper: {
        styleOverrides: {
          root: { backgroundImage: 'none' },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { fontWeight: 600, borderRadius: 8 },
        },
      },
      MuiTextField: {
        defaultProps: { variant: 'outlined' },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            backgroundColor: isDark ? alpha('#fff', 0.035) : '#FFFFFF',
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: isDark ? gold.light : burgundy.main },
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          head: {
            fontWeight: 700,
            fontSize: '0.76rem',
            letterSpacing: '0.045em',
            backgroundColor: isDark ? alpha('#C8A96A', 0.11) : alpha('#7A1F3D', 0.055),
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            borderRight: `1px solid ${isDark ? alpha('#fff', 0.08) : alpha('#7A1F3D', 0.1)}`,
          },
        },
      },
    },
  };
};

export const createAppTheme = (mode = 'light') => responsiveFontSizes(createTheme(getDesignTokens(mode)));
