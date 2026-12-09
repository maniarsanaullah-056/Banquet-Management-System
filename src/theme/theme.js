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
        default: isDark ? '#121316' : '#FAF8F5',
        paper: isDark ? '#1C1E23' : '#FFFFFF',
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
          '::selection': {
            backgroundColor: alpha(burgundy.main, 0.25),
          },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            borderRadius: 10,
            paddingInline: 20,
            paddingBlock: 10,
          },
          containedPrimary: {
            '&:hover': { backgroundColor: burgundy.dark },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 18,
            border: `1px solid ${isDark ? alpha('#fff', 0.08) : alpha('#7A1F3D', 0.08)}`,
            backgroundImage: 'none',
          },
        },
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
            backgroundColor: isDark ? alpha('#fff', 0.02) : '#fff',
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          head: {
            fontWeight: 700,
            backgroundColor: isDark ? alpha('#C8A96A', 0.08) : alpha('#7A1F3D', 0.04),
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
