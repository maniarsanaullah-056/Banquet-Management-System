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
  const accent = isDark ? gold.light : burgundy.main;
  const surfaceBorder = alpha(isDark ? gold.light : burgundy.main, isDark ? 0.22 : 0.16);
  const surfaceShadow = isDark ? '0 8px 24px rgba(0,0,0,.28)' : '0 6px 20px rgba(82,35,49,.09)';
  const hoverShadow = isDark ? '0 12px 35px rgba(0,0,0,.40)' : '0 12px 30px rgba(82,35,49,.15)';
  return {
    palette: {
      mode,
      primary: isDark ? { ...burgundy, main: '#D27799', light: '#E7A0B8', contrastText: '#20131C' } : burgundy,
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
            colorScheme: mode,
          },
          ':focus-visible': { outline: `2px solid ${isDark ? gold.light : burgundy.main}`, outlineOffset: 3 },
          '@media (prefers-reduced-motion: reduce)': {
            '*, *::before, *::after': { transitionDuration: '0.01ms !important', animationDuration: '0.01ms !important', scrollBehavior: 'auto !important' },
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
            minHeight: 40,
            transition: 'background .18s ease, border-color .18s ease, box-shadow .18s ease, transform .18s ease',
            '&:focus-visible': { outline: '2px solid ' + accent, outlineOffset: 3 },
            '&:not(.Mui-disabled):active': { transform: 'translateY(1px)' },
          },
          containedPrimary: {
            color: '#fff',
            backgroundColor: isDark ? '#963C5C' : '#7A1F3D',
            border: '1px solid ' + alpha('#fff', .18),
            boxShadow: '0 5px 14px ' + alpha('#7A1F3D', .25),
            '&:not(.Mui-disabled):hover': { backgroundColor: isDark ? '#A94C6C' : '#5A1630', boxShadow: '0 8px 20px ' + alpha('#7A1F3D', .32), transform: 'translateY(-1px)' },
            '&.Mui-disabled': { backgroundColor: isDark ? '#38313B' : '#E5DDE0', boxShadow: 'none' },
          },
          outlinedPrimary: {
            borderColor: surfaceBorder,
            '&:not(.Mui-disabled):hover': { borderColor: accent, boxShadow: '0 3px 12px ' + alpha(accent,.12), backgroundColor: alpha(accent,.06) },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 18,
            border: '1px solid ' + surfaceBorder,
            backgroundImage: 'linear-gradient(135deg, ' + alpha(isDark ? '#DCC48F' : '#C8A96A', isDark ? .035 : .075) + ', transparent 48%)',
            boxShadow: surfaceShadow,
            transition: 'border-color .2s ease, box-shadow .2s ease, transform .2s ease',
            '@media (hover: hover)': {
              '&:hover': { borderColor: alpha(accent,.44), boxShadow: hoverShadow },
            },
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 20,
            border: '1px solid ' + alpha(accent,.35),
            boxShadow: '0 24px 80px ' + alpha('#140A10',.38),
            maxHeight: 'calc(100dvh - 48px)',
            overflow: 'hidden',
            '@media (max-width: 599px)': { margin: 12, width: 'calc(100% - 24px)', maxHeight: 'calc(100dvh - 24px)', borderRadius: 16 },
          },
        },
      },
      MuiBackdrop: {
        styleOverrides: { root: { backgroundColor: 'rgba(20,12,18,.55)', backdropFilter: 'blur(5px)' } },
      },
      MuiDialogTitle: {
        styleOverrides: { root: { fontWeight: 800, padding: '20px 24px', borderBottom: '1px solid ' + surfaceBorder, background: 'linear-gradient(105deg, ' + alpha(accent,.10) + ', transparent)', flexShrink: 0, '@media (max-width: 599px)': { padding: '16px 18px' } } },
      },
      MuiDialogContent: {
        styleOverrides: { root: { minHeight: 0, overflow: 'auto', padding: '22px 24px', overscrollBehavior: 'contain', scrollbarWidth: 'thin', scrollbarColor: alpha(accent,.40) + ' transparent', '@media (max-width: 599px)': { padding: '18px 16px' } } },
      },
      MuiDialogActions: {
        styleOverrides: { root: { flexShrink: 0, padding: '16px 24px', gap: 8, flexWrap: 'wrap', borderTop: '1px solid ' + surfaceBorder, backgroundColor: isDark ? '#211D25' : '#FFFDF9', '& > :not(style) ~ :not(style)': { marginLeft: 0 }, '@media (max-width: 599px)': { padding: '12px 16px' } } },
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
            borderRadius: 11,
            backgroundColor: isDark ? alpha('#fff', 0.045) : '#FFFFFF',
            transition: 'background-color .18s ease, box-shadow .18s ease',
            '& .MuiOutlinedInput-notchedOutline': { borderColor: surfaceBorder, transition: 'border-color .18s ease' },
            '&:not(.Mui-disabled):not(.Mui-error):hover .MuiOutlinedInput-notchedOutline': { borderColor: alpha(accent,.65) },
            '&.Mui-focused:not(.Mui-error)': { boxShadow: '0 0 0 3px ' + alpha(accent,.12) },
            '&.Mui-focused:not(.Mui-error) .MuiOutlinedInput-notchedOutline': { borderColor: accent, borderWidth: 2 },
          },
        },
      },
      MuiInputLabel: {
        styleOverrides: { root: { fontWeight: 550, '&.Mui-focused:not(.Mui-error)': { color: accent } } },
      },
      MuiIconButton: {
        styleOverrides: { root: { transition: 'background-color .18s ease, transform .18s ease', '&:not(.Mui-disabled):hover': { backgroundColor: alpha(accent,.10) } } },
      },
      MuiTableRow: {
        styleOverrides: { root: { '&.MuiTableRow-hover:hover': { backgroundColor: alpha(accent,.055) } } },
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
