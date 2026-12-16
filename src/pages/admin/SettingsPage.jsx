import { useState } from 'react';
import { Box, Button, Card, CardContent, Divider, Grid, Stack, TextField, Typography } from '@mui/material';
import { Download, Save, Moon, Sun } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { useThemeMode } from '../../context/ThemeModeContext';
import PageHeader from '../../components/common/PageHeader';
import { api } from '../../services/api';
import { storage, STORAGE_KEYS } from '../../services/localStorage';

export default function SettingsPage() {
  const { settings, updateSettings } = useData();
  const { admin, updateAdminProfile, changeAdminPassword } = useAuth();
  const { notify } = useNotification();
  const { mode, toggleMode } = useThemeMode();

  const [biz, setBiz] = useState({
    businessName: settings.businessName || '',
    tagline: settings.tagline || '',
    phone: settings.phone || '',
    email: settings.email || '',
    address: settings.address || '',
  });
  const [profile, setProfile] = useState({ name: admin?.name || '', email: admin?.email || '', phone: admin?.phone || '' });
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });
  const saveBiz = async () => {
    try {
      await updateSettings(biz);
      notify('Business settings saved.');
    } catch (error) {
      notify(error.message, 'error');
    }
  };

  const saveProfile = async () => {
    if (!profile.name.trim() || !profile.email.trim()) return notify('Name and email are required.', 'error');
    try {
      await updateAdminProfile({ name: profile.name.trim(), email: profile.email.trim(), phone: profile.phone.trim() });
      notify('Profile updated.');
    } catch (error) {
      notify(error.message, 'error');
    }
  };

  const changePassword = async () => {
    if (!passwords.current || passwords.next.length < 12) return notify('Enter your current password and a new password of at least 12 characters.', 'error');
    if (passwords.next !== passwords.confirm) return notify('New passwords do not match.', 'error');
    try {
      await changeAdminPassword({ currentPassword: passwords.current, newPassword: passwords.next });
      setPasswords({ current: '', next: '', confirm: '' });
      notify('Password updated.');
    } catch (error) {
      notify(error.message, 'error');
    }
  };

  const handleExport = async (legacy = false) => {
    try {
      let backup;
      if (legacy) {
        backup = storage.exportAll();
        delete backup.data[STORAGE_KEYS.ADMIN];
        delete backup.data[STORAGE_KEYS.SESSION];
      } else {
        const [state, inbox] = await Promise.all([api('/admin/bootstrap'), api('/customer-inbox')]);
        backup = { exportedAt: new Date().toISOString(), version: 2, data: state, inbox: inbox.entries };
      }
      const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `banquet-${legacy ? 'legacy' : 'server'}-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
      notify('Backup exported.');
    } catch (error) {
      notify(error.message, 'error');
    }
  };

  return (
    <Box>
      <PageHeader title="Settings" subtitle="Manage business details, admin profile, theme, and data exports." />

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Card sx={{ mb: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Business Information</Typography>
              <Grid container spacing={2.5}>
                <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Business Name" value={biz.businessName} onChange={(e) => setBiz({ ...biz, businessName: e.target.value })} /></Grid>
                <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Tagline" value={biz.tagline} onChange={(e) => setBiz({ ...biz, tagline: e.target.value })} /></Grid>
                <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Phone" value={biz.phone} onChange={(e) => setBiz({ ...biz, phone: e.target.value })} /></Grid>
                <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Email" value={biz.email} onChange={(e) => setBiz({ ...biz, email: e.target.value })} /></Grid>
                <Grid size={{ xs: 12 }}><TextField fullWidth label="Address" value={biz.address} onChange={(e) => setBiz({ ...biz, address: e.target.value })} /></Grid>
              </Grid>
              <Button variant="contained" sx={{ mt: 2.5 }} startIcon={<Save size={18} />} onClick={saveBiz}>Save Settings</Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Admin Profile</Typography>
              <Grid container spacing={2.5}>
                <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Name" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></Grid>
                <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} /></Grid>
                <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Phone" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} /></Grid>
              </Grid>
              <Button variant="outlined" sx={{ mt: 2.5 }} onClick={saveProfile}>Update Profile</Button>

              <Divider sx={{ my: 3 }} />
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>Change Password</Typography>
              <Grid container spacing={2.5}>
                <Grid size={{ xs: 12, sm: 4 }}><TextField fullWidth type="password" label="Current Password" value={passwords.current} onChange={(e) => setPasswords({ ...passwords, current: e.target.value })} /></Grid>
                <Grid size={{ xs: 12, sm: 4 }}><TextField fullWidth type="password" label="New Password" value={passwords.next} onChange={(e) => setPasswords({ ...passwords, next: e.target.value })} /></Grid>
                <Grid size={{ xs: 12, sm: 4 }}><TextField fullWidth type="password" label="Confirm New Password" value={passwords.confirm} onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })} /></Grid>
              </Grid>
              <Button variant="outlined" sx={{ mt: 2.5 }} onClick={changePassword}>Change Password</Button>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 5 }}>
          <Card sx={{ mb: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>Appearance</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Switch between light and dark mode.</Typography>
              <Button variant="outlined" startIcon={mode === 'dark' ? <Sun size={18} /> : <Moon size={18} />} onClick={toggleMode}>
                Switch to {mode === 'dark' ? 'Light' : 'Dark'} Mode
              </Button>
            </CardContent>
          </Card>

          <Card sx={{ mb: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>Data Exports</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Export the current server records or download older browser data for migration with the backend importer.</Typography>
              <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
                <Button variant="outlined" startIcon={<Download size={18} />} onClick={() => handleExport()}>Export Server Data</Button>
                <Button variant="outlined" startIcon={<Download size={18} />} onClick={() => handleExport(true)}>Export Old Browser Data</Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>


    </Box>
  );
}
