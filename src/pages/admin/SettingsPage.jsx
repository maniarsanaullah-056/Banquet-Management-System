import { useRef, useState } from 'react';
import { Alert, Box, Button, Card, CardContent, Divider, Grid, Stack, TextField, Typography } from '@mui/material';
import { Download, Upload, RotateCcw, Save, Moon, Sun } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { useThemeMode } from '../../context/ThemeModeContext';
import PageHeader from '../../components/common/PageHeader';
import ConfirmDialog from '../../components/common/ConfirmDialog';

export default function SettingsPage() {
  const { settings, updateSettings, exportBackup, importBackup, resetAllDemoData } = useData();
  const { admin, updateAdminProfile } = useAuth();
  const { notify } = useNotification();
  const { mode, toggleMode } = useThemeMode();
  const fileRef = useRef(null);

  const [biz, setBiz] = useState({
    businessName: settings.businessName || '',
    tagline: settings.tagline || '',
    phone: settings.phone || '',
    email: settings.email || '',
    address: settings.address || '',
  });
  const [profile, setProfile] = useState({ name: admin?.name || '', email: admin?.email || '', phone: admin?.phone || '' });
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });
  const [confirmReset, setConfirmReset] = useState(false);

  const saveBiz = () => { updateSettings(biz); notify('Business settings saved.'); };
  const saveProfile = () => {
    if (!profile.name.trim() || !profile.email.trim()) return notify('Name and email are required.', 'error');
    updateAdminProfile({ name: profile.name.trim(), email: profile.email.trim(), phone: profile.phone.trim() });
    notify('Profile updated.');
  };
  const changePassword = () => {
    if (!passwords.current || !passwords.next) return notify('Fill in all password fields.', 'error');
    if (passwords.current !== admin?.password) return notify('Current password is incorrect.', 'error');
    if (passwords.next.length < 6) return notify('New password must be at least 6 characters.', 'error');
    if (passwords.next !== passwords.confirm) return notify('New passwords do not match.', 'error');
    updateAdminProfile({ password: passwords.next });
    setPasswords({ current: '', next: '', confirm: '' });
    notify('Password updated.');
  };

  const handleExport = () => {
    const data = exportBackup();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `banquet-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Backup exported.');
  };

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const payload = JSON.parse(text);
      importBackup(payload);
      notify('Backup imported successfully. Reloading...');
      setTimeout(() => window.location.reload(), 500);
    } catch (err) {
      notify(err.message || 'Failed to import backup.', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const doReset = () => {
    resetAllDemoData();
    setConfirmReset(false);
    notify('Demo data has been reset.');
    // refresh local form from seeded settings
    setTimeout(() => window.location.reload(), 400);
  };

  return (
    <Box>
      <PageHeader title="Settings" subtitle="Manage business details, admin profile, theme, and local data backups." />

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
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>Backup & Restore</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Export all local data as JSON, or import a previous backup.</Typography>
              <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
                <Button variant="outlined" startIcon={<Download size={18} />} onClick={handleExport}>Export Backup</Button>
                <Button variant="outlined" startIcon={<Upload size={18} />} onClick={() => fileRef.current?.click()}>Import Backup</Button>
                <input ref={fileRef} type="file" hidden accept="application/json" onChange={handleImport} />
              </Stack>
            </CardContent>
          </Card>

          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>Demo Data</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Reset the system to the original demo dataset. This will replace current local data.</Typography>
              <Alert severity="warning" sx={{ mb: 2 }}>This action will overwrite halls, bookings, customers, payments, expenses, and settings on this device.</Alert>
              <Button variant="contained" color="error" startIcon={<RotateCcw size={18} />} onClick={() => setConfirmReset(true)}>Reset Demo Data</Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <ConfirmDialog open={confirmReset} title="Reset Demo Data" message="This will replace all local data with the original demo data. Continue?" confirmLabel="Reset Data" color="error" onClose={() => setConfirmReset(false)} onConfirm={doReset} />
    </Box>
  );
}
