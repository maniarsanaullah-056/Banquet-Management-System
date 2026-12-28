import { useState } from 'react';
import { Link as RouterLink, NavLink, useLocation } from 'react-router-dom';
import {
  AppBar, Box, Button, Container, Drawer, IconButton, List, ListItemButton, ListItemText, Stack, Toolbar, Typography, useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { Menu, X, Phone, Moon, Sun, CalendarDays } from 'lucide-react';
import { useThemeMode } from '../../context/ThemeModeContext';

const links = [
  { label: 'Home', to: '/customer' },
  { label: 'About', to: '/about' },
  { label: 'Our Halls', to: '/halls' },
  { label: 'Facilities', to: '/facilities' },
  { label: 'Track Booking', to: '/booking-status' },
  { label: 'Contact', to: '/contact' },
];

export default function PublicNavbar() {
  const [open, setOpen] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'));
  const { mode, toggleMode } = useThemeMode();
  const location = useLocation();

  const navButtonSx = (active) => ({
    color: active ? (theme.palette.mode === 'dark' ? 'secondary.light' : 'primary.dark') : 'text.secondary',
    borderRadius: 2,
    backgroundColor: active ? (theme.palette.mode === 'dark' ? 'rgba(200,169,106,.12)' : 'rgba(122,31,61,.07)') : 'transparent',
    fontWeight: active ? 700 : 500,
    position: 'relative',
    '&:hover': { color: theme.palette.mode === 'dark' ? 'secondary.light' : 'primary.dark', backgroundColor: 'action.hover' },
  });

  return (
    <>
      <AppBar
        position="sticky"
        color="transparent"
        elevation={0}
        sx={{
          backdropFilter: 'blur(14px)',
          backgroundColor: (t) => t.palette.mode === 'dark' ? 'rgba(18,19,22,0.88)' : 'rgba(250,248,245,0.92)',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Container maxWidth="xl">
          <Toolbar disableGutters sx={{ minHeight: { xs: 68, sm: 74 }, gap: { xs: 1, sm: 1.5 } }}>
            <Box component={RouterLink} to="/" aria-label="System overview" sx={{ textDecoration: 'none', color: 'inherit', display: 'flex', alignItems: 'center', gap: 1.2, mr: { xs: 0, sm: 2 }, flexShrink: 0 }}>
              <Box
                sx={{
                  width: 42, height: 42, borderRadius: '12px',
                  background: 'linear-gradient(135deg, #7A1F3D 0%, #C8A96A 100%)',
                  display: 'grid', placeItems: 'center', color: '#fff', fontFamily: '"Playfair Display", serif', fontWeight: 800, fontSize: 18,
                  boxShadow: '0 8px 18px rgba(122,31,61,0.25)',
                }}
              >
                M
              </Box>
              <Box>
                <Typography sx={{ fontFamily: '"Playfair Display", serif', fontWeight: 700, fontSize: { xs: 18, md: 22 }, lineHeight: 1.1, color: (t) => t.palette.mode === 'dark' ? 'secondary.light' : 'primary.main' }}>
                  Maniar'$
                </Typography>
                <Typography sx={{ fontSize: 10, letterSpacing: '0.22em', textTransform: 'uppercase', color: 'text.secondary', fontWeight: 600 }}>
                  Banquet & Events
                </Typography>
              </Box>
            </Box>

            {!isMobile && (
              <Stack direction="row" spacing={0.5} sx={{ ml: 'auto', alignItems: 'center' }}>
                {links.map((link) => {
                  const active = location.pathname === link.to;
                  return (
                    <Button key={link.to} component={NavLink} to={link.to} sx={navButtonSx(active)}>
                      {link.label}
                    </Button>
                  );
                })}
              </Stack>
            )}

            <Stack direction="row" spacing={1} sx={{ ml: isMobile ? 'auto' : 1, alignItems: 'center' }}>
              <IconButton onClick={toggleMode} color="inherit" aria-label="toggle theme" sx={{ border: '1px solid', borderColor: 'divider' }}>
                {mode === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </IconButton>
              {!isMobile && (
                <Button component={RouterLink} to="/booking" variant="contained" color="primary" startIcon={<CalendarDays size={18} />}>
                  Book Now
                </Button>
              )}
              {isMobile && (
                <IconButton onClick={() => setOpen(true)} aria-label="open menu" sx={{ border: '1px solid', borderColor: 'divider' }}>
                  <Menu size={20} />
                </IconButton>
              )}
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>

      <Drawer anchor="right" open={open} onClose={() => setOpen(false)} slotProps={{ paper: { sx: { width: 'min(320px, 88vw)', p: 2.5 } } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
          <Typography sx={{ fontFamily: '"Playfair Display", serif', fontWeight: 700, color: 'primary.main' }}>Menu</Typography>
          <IconButton onClick={() => setOpen(false)} aria-label="close menu"><X size={20} /></IconButton>
        </Stack>
        <List sx={{ p: 0 }}>
          {links.map((link) => (
            <ListItemButton
              key={link.to}
              component={NavLink}
              to={link.to}
              onClick={() => setOpen(false)}
              selected={location.pathname === link.to}
              sx={{ borderRadius: 2, mb: 0.5 }}
            >
              <ListItemText primary={link.label} primaryTypographyProps={{ fontWeight: 600 }} />
            </ListItemButton>
          ))}
        </List>
        <Button component={RouterLink} to="/booking" variant="contained" fullWidth sx={{ mt: 2 }} onClick={() => setOpen(false)} startIcon={<CalendarDays size={18} />}>
          Book Now
        </Button>
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 3, color: 'text.secondary' }}>
          <Phone size={16} />
          <Typography variant="body2">+92 300 1234567</Typography>
        </Stack>
      </Drawer>
    </>
  );
}
