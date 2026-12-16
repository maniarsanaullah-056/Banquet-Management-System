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
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Box component="nav" sx={{ width: { lg: ADMIN_DRAWER_WIDTH }, flexShrink: { lg: 0 } }}>
        <AdminSidebar mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} />
      </Box>
      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <AdminNavbar onMenuClick={() => setMobileOpen(true)} />
        <Box component="main" sx={{ flex: 1, p: { xs: 2, sm: 3 }, minWidth: 0 }}>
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
