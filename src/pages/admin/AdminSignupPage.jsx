import { useState } from 'react';
import { Link as RouterLink, Navigate, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Card, CardContent, Container, IconButton, InputAdornment, Stack, TextField, Typography } from '@mui/material';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';

export default function AdminSignupPage() {
  const { signup, isAuthenticated } = useAuth();
  const { notify } = useNotification();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) return <Navigate to="/admin/dashboard" replace />;

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim() || !form.email.trim() || !form.password) {
      setError('Name, email, and password are required.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await signup(form);
      notify('Admin account created successfully.', 'success');
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Signup failed.');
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
              <Typography sx={{ fontFamily: '"Playfair Display", serif', fontWeight: 700, fontSize: 24, lineHeight: 1.1, color: 'primary.main' }}>Multi-Talent</Typography>
              <Typography sx={{ fontSize: 10, letterSpacing: '0.22em', textTransform: 'uppercase', color: 'text.secondary', fontWeight: 600 }}>Banquet Admin</Typography>
            </Box>
          </Box>
        </Box>
        <Card>
          <CardContent sx={{ p: { xs: 3, md: 4 } }}>
            <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, textAlign: 'center' }}>Create Admin Account</Typography>
            <Typography color="text.secondary" sx={{ mb: 3, textAlign: 'center', lineHeight: 1.7 }}>
              Set up your local admin account to manage the banquet system.
            </Typography>
            <Alert severity="info" sx={{ mb: 2.5 }}>This is a frontend-only demo. Credentials are stored locally in this browser.</Alert>
            {error && <Alert severity="error" sx={{ mb: 2.5 }}>{error}</Alert>}
            <Box component="form" onSubmit={handleSubmit} noValidate>
              <Stack spacing={2.5}>
                <TextField fullWidth label="Full Name" name="name" value={form.name} onChange={handleChange} />
                <TextField fullWidth label="Email Address" name="email" type="email" value={form.email} onChange={handleChange} />
                <TextField fullWidth label="Phone Number (optional)" name="phone" value={form.phone} onChange={handleChange} />
                <TextField
                  fullWidth label="Password" name="password" type={show ? 'text' : 'password'} value={form.password} onChange={handleChange}
                  InputProps={{ endAdornment: (<InputAdornment position="end"><IconButton onClick={() => setShow((s) => !s)} edge="end">{show ? <EyeOff size={18} /> : <Eye size={18} />}</IconButton></InputAdornment>) }}
                />
                <TextField fullWidth label="Confirm Password" name="confirmPassword" type={show ? 'text' : 'password'} value={form.confirmPassword} onChange={handleChange} />
                <Button type="submit" variant="contained" size="large" disabled={loading} startIcon={<UserPlus size={18} />}>
                  {loading ? 'Creating account...' : 'Create Account'}
                </Button>
              </Stack>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 3, textAlign: 'center' }}>
              Already have an account? <Typography component={RouterLink} to="/admin/login" sx={{ color: 'primary.main', fontWeight: 700, textDecoration: 'none' }}>Sign in</Typography>
            </Typography>
          </CardContent>
        </Card>
        <Typography variant="body2" sx={{ textAlign: 'center', mt: 2.5 }}>
          <Typography component={RouterLink} to="/" sx={{ color: 'text.secondary', textDecoration: 'none', '&:hover': { color: 'primary.main' } }}>← Back to website</Typography>
        </Typography>
      </Container>
    </Box>
  );
}
