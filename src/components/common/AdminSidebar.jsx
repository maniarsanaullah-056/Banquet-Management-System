import { Link as RouterLink, useLocation } from 'react-router-dom';
import { Box, Divider, Drawer, List, ListItemButton, ListItemIcon, ListItemText, Typography } from '@mui/material';
import {
  LayoutDashboard, CalendarDays, BookOpen, Clock, CheckCircle2, XCircle, BadgeCheck,
  Building2, Users, Inbox, CreditCard, FileText, Wallet, BarChart3, Settings,
} from 'lucide-react';

const drawerWidth = 280;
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

function SidebarContent({ onNavigate }) {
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
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ px: 2.5, py: 2.5, display: 'flex', alignItems: 'center', gap: 1.2 }}>
        <Box sx={{ width: 42, height: 42, borderRadius: '12px', background: 'linear-gradient(135deg, #7A1F3D 0%, #C8A96A 100%)', display: 'grid', placeItems: 'center', color: '#fff', fontFamily: '"Playfair Display", serif', fontWeight: 800, fontSize: 18 }}>M</Box>
        <Box>
          <Typography sx={{ fontFamily: '"Playfair Display", serif', fontWeight: 700, fontSize: 20, lineHeight: 1.1, color: (t) => t.palette.mode === 'dark' ? 'secondary.light' : 'primary.main' }}>Maniar'$</Typography>
          <Typography sx={{ fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'text.secondary', fontWeight: 600 }}>Admin Panel</Typography>
        </Box>
      </Box>
      <Divider />
      <Box sx={{ px: 1.25, py: 1.1, flex: 1, overflowY: 'auto' }}>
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
                borderRadius: 2,
                mb: 0.4,
                py: .72,
                minHeight: 38,
                color: active ? 'text.primary' : 'text.secondary',
                '&.Mui-selected': {
                  bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(200,169,106,0.12)' : 'rgba(122,31,61,0.08)',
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
      <Box sx={{ p: 2 }}>
        <Typography variant="caption" color="text.secondary">© {CURRENT_YEAR} Maniar'$ Banquet</Typography>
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
        sx={{ display: { xs: 'block', lg: 'none' }, '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box' } }}
      >
        <SidebarContent onNavigate={onMobileClose} />
      </Drawer>
      <Drawer
        variant="permanent"
        open
        sx={{ display: { xs: 'none', lg: 'block' }, '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box', position: 'relative', height: '100vh' } }}
      >
        <SidebarContent />
      </Drawer>
    </>
  );
}

export const ADMIN_DRAWER_WIDTH = 280;
