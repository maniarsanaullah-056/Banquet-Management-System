import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Alert, Box, Button, CircularProgress } from '@mui/material';
import AdminSidebar, { ADMIN_DRAWER_WIDTH } from '../components/common/AdminSidebar';
import { useData } from '../context/DataContext';
import AdminNavbar from '../components/common/AdminNavbar';

export default function AdminLayout() {
  const { dataLoading, dataReady, dataError, refresh } = useData();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <Box sx={{ display: 'flex', minHeight: '100dvh' }}>
      <Box component="nav" aria-label="Admin navigation" sx={{ width: { xs: 0, lg: ADMIN_DRAWER_WIDTH }, flexShrink: 0, position: { lg: 'sticky' }, top: 0, alignSelf: 'flex-start', height: { lg: '100dvh' }, minHeight: 0 }}>
        <AdminSidebar mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} />
      </Box>
      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <AdminNavbar onMenuClick={() => setMobileOpen(true)} />
        <Box component="main" sx={{ flex: 1, p: { xs: 1.5, sm: 2.5, xl: 3.5 }, minWidth: 0, width: '100%', maxWidth: 1760, mx: 'auto' }}>
          {dataError && (
            <Alert severity="error" sx={{ mb: 2 }} action={<Button color="inherit" onClick={refresh}>Retry</Button>}>
              {dataError}
            </Alert>
          )}
          {dataLoading && <CircularProgress size={28} />}
          {dataReady && <Outlet />}
        </Box>
      </Box>
    </Box>
  );
}
