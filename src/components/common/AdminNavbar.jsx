import { AppBar, Avatar, Box, IconButton, Menu, MenuItem, Stack, Toolbar, Tooltip, Typography } from '@mui/material';
import { Menu as MenuIcon, Moon, Sun, ExternalLink, LogOut, User } from 'lucide-react';
import { useState } from 'react';
import { useLocation, useNavigate, Link as RouterLink } from 'react-router-dom';
import { useThemeMode } from '../../context/ThemeModeContext';
import { useNotification } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';

const titles = {
  '/admin/dashboard': 'Dashboard',
  '/admin/calendar': 'Booking Calendar',
  '/admin/bookings': 'Bookings',
  '/admin/halls': 'Hall Management',
  '/admin/customers': 'Customers',
  '/admin/inbox': 'Customer Inbox',
  '/admin/payments': 'Payments',
  '/admin/invoices': 'Invoices & Receipts',
  '/admin/expenses': 'Expenses',
  '/admin/reports': 'Reports & Analytics',
  '/admin/settings': 'Settings',
};

function getTitle(pathname, search) {
  if (pathname === '/admin/bookings') {
    const status = new URLSearchParams(search).get('status');
    if (status === 'pending') return 'Pending Bookings';
    if (status === 'confirmed') return 'Confirmed Bookings';
    if (status === 'cancelled') return 'Cancelled Bookings';
    if (status === 'completed') return 'Completed Events';
    return 'All Bookings';
  }
  return titles[pathname] || 'Admin';
}

export default function AdminNavbar({ onMenuClick }) {
  const { mode, toggleMode } = useThemeMode();
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const { notify } = useNotification();
  const location = useLocation();
  const [anchorEl, setAnchorEl] = useState(null);

  const title = getTitle(location.pathname, location.search);
  const initials = (admin?.name || 'A').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

  const handleLogout = async () => {
    setAnchorEl(null);
    try {
      await logout();
      navigate('/admin/login', { replace: true });
    } catch (error) {
      notify(error.message, 'error');
    }
  };

  return (
    <AppBar
      position="sticky"
      color="transparent"
      elevation={0}
      sx={{
        backdropFilter: 'blur(10px)',
        backgroundColor: (t) => t.palette.mode === 'dark' ? 'rgba(28,30,35,0.85)' : 'rgba(250,248,245,0.9)',
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Toolbar sx={{ gap: { xs: .65, sm: 1.5 }, minHeight: { xs: 60, sm: 72 }, px: { xs: 1, sm: 2.5 } }}>
        <IconButton onClick={onMenuClick} aria-label="open admin menu" sx={{ display: { lg: 'none' }, border: '1px solid', borderColor: 'divider' }}>
          <MenuIcon size={20} />
        </IconButton>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }} noWrap>{title}</Typography>
          <Typography variant="caption" color="text.secondary" noWrap>Maniar'$ Banquet Management</Typography>
        </Box>

        <Tooltip title="View website">
          <IconButton component={RouterLink} to="/customer" target="_blank" aria-label="View website" sx={{ display: { xs: 'none', sm: 'inline-flex' }, border: '1px solid', borderColor: 'divider' }}>
            <ExternalLink size={18} />
          </IconButton>
        </Tooltip>
        <Tooltip title={mode === 'dark' ? 'Light mode' : 'Dark mode'}>
          <IconButton onClick={toggleMode} aria-label="toggle theme" sx={{ border: '1px solid', borderColor: 'divider' }}>
            {mode === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </IconButton>
        </Tooltip>

        <Stack direction="row" spacing={1} alignItems="center" onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ cursor: 'pointer', ml: { xs: 0, sm: .5 }, p: .5, pr: { xs: .5, sm: 1 }, borderRadius: 2.5, border: '1px solid', borderColor: 'divider', '&:hover': { bgcolor: 'action.hover' } }}>
          <Avatar sx={{ width: 38, height: 38, bgcolor: 'primary.main', fontSize: 14, fontWeight: 700 }}>{initials}</Avatar>
          <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
            <Typography variant="body2" sx={{ fontWeight: 700, lineHeight: 1.2 }}>{admin?.name || 'Admin'}</Typography>
            <Typography variant="caption" color="text.secondary">Administrator</Typography>
          </Box>
        </Stack>
        <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)} transformOrigin={{ horizontal: 'right', vertical: 'top' }} anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}>
          <MenuItem onClick={() => { setAnchorEl(null); navigate('/admin/settings'); }}>
            <User size={16} style={{ marginRight: 10 }} /> Profile & Settings
          </MenuItem>
          <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
            <LogOut size={16} style={{ marginRight: 10 }} /> Logout
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
}
