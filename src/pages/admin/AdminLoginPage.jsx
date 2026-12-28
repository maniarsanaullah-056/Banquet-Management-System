import { useState } from 'react';
import { Link as RouterLink, Navigate, useLocation } from 'react-router-dom';
import { Alert, Box, Button, Card, CardContent, Container, IconButton, InputAdornment, Stack, TextField, Typography } from '@mui/material';
import { Eye, EyeOff, LogIn, KeyRound } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';

export default function AdminLoginPage() {
  const { login, isAuthenticated, loading: checkingSession } = useAuth();
  const { notify } = useNotification();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [recovering, setRecovering] = useState(false);
  const [recovery, setRecovery] = useState({ code: '', newPassword: '', confirmPassword: '' });
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) return <Navigate to={location.state?.from || '/admin/dashboard'} replace />;

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email.trim() || !form.password) {
      setError('Email and password are required.');
      return;
    }
    setLoading(true);
    try {
      await login(form);
      notify('Welcome back!', 'success');
    } catch (err) {
      setError(err.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  const toggleRecovery = () => {
    setRecovering((value) => !value);
    setError('');
    setSuccess('');
    setShow(false);
    setForm((value) => ({ ...value, password: '' }));
    setRecovery({ code: '', newPassword: '', confirmPassword: '' });
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email.trim() || !/^[a-f0-9]{48}$/i.test(recovery.code.trim())) {
      setError('Enter your admin email and the complete one-time recovery code.');
      return;
    }
    if (recovery.newPassword.length < 12 || recovery.newPassword.length > 128 || recovery.newPassword !== recovery.confirmPassword) {
      setError('Use a new password of 12–128 characters and confirm it exactly.');
      return;
    }
    setLoading(true);
    try {
      await api('/auth/reset-password', { method: 'POST', data: { email: form.email, code: recovery.code.trim(), newPassword: recovery.newPassword } });
      toggleRecovery();
      setSuccess('Password reset successfully. Sign in with your new password.');
    } catch (err) {
      setError(err.message || 'Password reset failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 2, bgcolor: (t) => t.palette.mode === 'dark' ? 'background.default' : '#F6F1EC' }}>
      <Container maxWidth="sm">
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Box component={RouterLink} to="/" sx={{ textDecoration: 'none', color: 'inherit', display: 'inline-flex', alignItems: 'center', gap: 1.2 }}>
            <Box sx={{ width: 48, height: 48, borderRadius: '14px', background: 'linear-gradient(135deg, #7A1F3D 0%, #C8A96A 100%)', display: 'grid', placeItems: 'center', color: '#fff', fontFamily: '"Playfair Display", serif', fontWeight: 800, fontSize: 20 }}>M</Box>
            <Box sx={{ textAlign: 'left' }}>
              <Typography sx={{ fontFamily: '"Playfair Display", serif', fontWeight: 700, fontSize: 24, lineHeight: 1.1, color: 'primary.main' }}>Maniar'$ Management</Typography>
              <Typography sx={{ fontSize: 10, letterSpacing: '0.22em', textTransform: 'uppercase', color: 'text.secondary', fontWeight: 600 }}>Banquet Admin</Typography>
            </Box>
          </Box>
        </Box>
        <Card>
          <CardContent sx={{ p: { xs: 3, md: 4 } }}>
            <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, textAlign: 'center' }}>{recovering ? 'Reset Admin Password' : 'Admin Login'}</Typography>
            <Typography color="text.secondary" sx={{ mb: 3, textAlign: 'center', lineHeight: 1.7 }}>
              {recovering ? 'Use a private, one-time recovery code to set a new password.' : 'Sign in to manage bookings, halls, payments, and reports.'}
            </Typography>
            {success && <Alert severity="success" sx={{ mb: 2.5 }}>{success}</Alert>}
            {error && <Alert severity="error" sx={{ mb: 2.5 }}>{error}</Alert>}
            {recovering ? (
              <Box component="form" onSubmit={handleReset} noValidate>
                <Stack spacing={2.5}>
                  <Alert severity="info">Ask your trusted backend administrator to generate a private recovery code. Codes expire after 15 minutes and can only be used once.</Alert>
                  <TextField fullWidth label="Admin email" name="email" type="email" value={form.email} onChange={handleChange} autoComplete="email" required />
                  <TextField fullWidth label="Recovery code" type="password" value={recovery.code} onChange={(e) => setRecovery((f) => ({ ...f, code: e.target.value }))} autoComplete="one-time-code" required />
                  <TextField fullWidth label="New password" type="password" value={recovery.newPassword} onChange={(e) => setRecovery((f) => ({ ...f, newPassword: e.target.value }))} autoComplete="new-password" helperText="12–128 characters" required />
                  <TextField fullWidth label="Confirm new password" type="password" value={recovery.confirmPassword} onChange={(e) => setRecovery((f) => ({ ...f, confirmPassword: e.target.value }))} autoComplete="new-password" required />
                  <Button type="submit" variant="contained" size="large" disabled={loading || checkingSession} startIcon={<KeyRound size={18} />}>{loading ? 'Resetting...' : 'Reset password'}</Button>
                  <Button onClick={toggleRecovery} disabled={loading}>Back to admin login</Button>
                </Stack>
              </Box>
            ) : (
            <Box component="form" onSubmit={handleSubmit} noValidate>
              <Stack spacing={2.5}>
                <TextField fullWidth label="Email Address" name="email" type="email" value={form.email} onChange={handleChange} autoComplete="email" />
                <TextField
                  fullWidth
                  label="Password"
                  name="password"
                  type={show ? 'text' : 'password'}
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  slotProps={{ input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShow((s) => !s)} edge="end" aria-label="toggle password visibility">
                          {show ? <EyeOff size={18} /> : <Eye size={18} />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  } }}
                />
                <Button type="button" onClick={toggleRecovery} disabled={loading} sx={{ alignSelf: 'flex-end', textTransform: 'none' }}>Forgot Password?</Button>
                <Button type="submit" variant="contained" size="large" disabled={loading || checkingSession} startIcon={<LogIn size={18} />}>
                  {loading ? 'Signing in...' : 'Sign In'}
                </Button>
              </Stack>
            </Box>
            )}
          </CardContent>
        </Card>
        <Typography variant="body2" sx={{ textAlign: 'center', mt: 2.5 }}>
          <Typography component={RouterLink} to="/" sx={{ color: 'text.secondary', textDecoration: 'none', '&:hover': { color: 'primary.main' } }}>← Back to website</Typography>
        </Typography>
      </Container>
    </Box>
  );
}
