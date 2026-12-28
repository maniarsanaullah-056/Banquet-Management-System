import { alpha } from '@mui/material/styles';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { Box, Divider, Drawer, IconButton, List, ListItemButton, ListItemIcon, ListItemText, Typography } from '@mui/material';
import {
  LayoutDashboard, CalendarDays, BookOpen, Clock, CheckCircle2, XCircle, BadgeCheck,
  Building2, Users, Inbox, CreditCard, FileText, Wallet, BarChart3, Settings, X, ShieldCheck,
} from 'lucide-react';

const drawerWidth = 264;
const CURRENT_YEAR = new Date().getFullYear();

const navItems = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Booking Calendar', to: '/admin/calendar', icon: CalendarDays },
  { label: 'All Bookings', to: '/admin/bookings', icon: BookOpen },
  { label: 'Pending Bookings', to: '/admin/bookings?status=pending', match: '/admin/bookings', status: 'pending', icon: Clock },
  { label: 'Confirmed Bookings', to: '/admin/bookings?status=confirmed', match: '/admin/bookings', status: 'confirmed', icon: CheckCircle2 },
  { label: 'Cancelled Bookings', to: '/admin/bookings?status=cancelled', match: '/admin/bookings', status: 'cancelled', icon: XCircle },
  { label: 'Completed Events', to: '/admin/bookings?status=completed', match: '/admin/bookings', status: 'completed', icon: BadgeCheck },
  { label: 'Hall Management', to: '/admin/halls', icon: Building2 },
  { label: 'Customers', to: '/admin/customers', icon: Users },
  { label: 'Customer Inbox', to: '/admin/inbox', icon: Inbox },
  { label: 'Payments', to: '/admin/payments', icon: CreditCard },
  { label: 'Invoices & Receipts', to: '/admin/invoices', icon: FileText },
  { label: 'Expenses', to: '/admin/expenses', icon: Wallet },
  { label: 'Reports & Analytics', to: '/admin/reports', icon: BarChart3 },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
];

const navSections = [
  { title: 'Operations', items: navItems.slice(0, 9) },
  { title: 'Communication', items: navItems.slice(9, 10) },
  { title: 'Finance & settings', items: navItems.slice(10) },
];

function SidebarContent({ onNavigate, onClose }) {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const currentStatus = params.get('status');

  const isActive = (item) => {
    if (item.status) {
      return location.pathname === '/admin/bookings' && currentStatus === item.status;
    }
    if (item.to === '/admin/bookings') {
      return location.pathname === '/admin/bookings' && !currentStatus;
    }
    return location.pathname === item.to || (item.to !== '/admin/dashboard' && location.pathname.startsWith(item.to) && !item.status);
  };

  return (
    <Box sx={{ height: '100%', minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', bgcolor: 'background.paper', backgroundImage: (t) => 'linear-gradient(180deg, ' + alpha(t.palette.secondary.main,.10) + ', transparent 160px)' }}>
      <Box sx={{ px: 2, py: 2, display: 'flex', alignItems: 'center', gap: 1.25, flexShrink: 0 }}>
        <Box sx={{ width: 44, height: 44, flexShrink: 0, boxShadow: '0 5px 12px rgba(122,31,61,.24)', borderRadius: '12px', background: 'linear-gradient(135deg, #7A1F3D 0%, #C8A96A 100%)', display: 'grid', placeItems: 'center', color: '#fff', fontFamily: '"Playfair Display", serif', fontWeight: 800, fontSize: 18 }}>M</Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontFamily: '"Playfair Display", serif', fontWeight: 700, fontSize: 20, lineHeight: 1.1, color: (t) => t.palette.mode === 'dark' ? 'secondary.light' : 'primary.main' }}>Maniar'$</Typography>
          <Typography sx={{ fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'text.secondary', fontWeight: 600 }}>Admin Panel</Typography>
        </Box>
        {onClose && <IconButton aria-label="Close admin menu" onClick={onClose} size="small"><X size={19} /></IconButton>}
      </Box>
      <Divider />
      <Box sx={{ px: 1.25, py: 1.2, flex: '1 1 auto', minHeight: 0, overflowY: 'auto', overflowX: 'hidden', overscrollBehavior: 'contain', scrollbarWidth: 'thin', scrollbarColor: (t) => alpha(t.palette.secondary.main,.46) + ' transparent' }}>
        {navSections.map(({ title, items }) => (
          <List key={title} aria-label={title} disablePadding sx={{ mb: 1.2 }}>
            <Typography component="li" variant="overline" color="text.secondary" sx={{ listStyle: 'none', display: 'block', px: 1.5, py: .5, fontSize: '.66rem', fontWeight: 750, letterSpacing: '.13em' }}>
              {title}
            </Typography>
            {items.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);
          return (
            <ListItemButton
              key={item.label}
              component={RouterLink}
              to={item.to}
              onClick={onNavigate}
              selected={active}
              aria-current={active ? 'page' : undefined}
              sx={{
                position: 'relative',
                borderRadius: 2.25,
                border: '1px solid transparent',
                mb: .35,
                px: 1.25,
                py: .65,
                minHeight: 40,
                transition: 'background-color .18s ease, border-color .18s ease, color .18s ease',
                '&:hover': { borderColor: 'divider', bgcolor: 'action.hover' },
                color: active ? 'text.primary' : 'text.secondary',
                '&.Mui-selected': {
                  bgcolor: (t) => alpha(t.palette.primary.main, t.palette.mode === 'dark' ? .13 : .09),
                  borderColor: (t) => alpha(t.palette.mode === 'dark' ? t.palette.secondary.light : t.palette.primary.main,.25),
                  '&::before': { content: '""', position: 'absolute', left: 0, top: 8, bottom: 8, width: 3, borderRadius: '0 3px 3px 0', bgcolor: (t) => t.palette.mode === 'dark' ? 'secondary.light' : 'primary.main' },
                  color: (t) => t.palette.mode === 'dark' ? 'secondary.light' : 'primary.dark',
                  '&:hover': { bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(200,169,106,0.16)' : 'rgba(122,31,61,0.12)' },
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 34, color: 'inherit' }}>
                <Icon size={19} />
              </ListItemIcon>
              <ListItemText primary={item.label} primaryTypographyProps={{ fontSize: 14, fontWeight: active ? 700 : 500 }} />
            </ListItemButton>
          );
            })}
          </List>
        ))}
      </Box>
      <Divider />
      <Box sx={{ p: 1.4, flexShrink: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, border: '1px solid', borderColor: 'divider', borderRadius: 2.5, p: 1.25, bgcolor: (t) => alpha(t.palette.secondary.main,.07) }}>
          <ShieldCheck size={22} />
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body2" fontWeight={750} noWrap>Admin workspace</Typography>
            <Typography variant="caption" color="text.secondary" noWrap>Maniar'$ Banquet | {CURRENT_YEAR}</Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

export default function AdminSidebar({ mobileOpen, onMobileClose }) {
  return (
    <>
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onMobileClose}
        ModalProps={{ keepMounted: true }}
        sx={{ display: { xs: 'block', lg: 'none' }, '& .MuiDrawer-paper': { width: 'min(264px, calc(100vw - 28px))', boxSizing: 'border-box', height: '100dvh', overflow: 'hidden' } }}
      >
        <SidebarContent onNavigate={onMobileClose} onClose={onMobileClose} />
      </Drawer>
      <Drawer
        variant="permanent"
        open
        sx={{ display: { xs: 'none', lg: 'block' }, height: '100%', '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box', position: 'relative', height: '100%', overflow: 'hidden' } }}
      >
        <SidebarContent />
      </Drawer>
    </>
  );
}

export const ADMIN_DRAWER_WIDTH = drawerWidth;
