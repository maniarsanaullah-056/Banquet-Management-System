import { Box, Container, Divider, Grid, IconButton, Stack, Typography, Link as MuiLink } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, Globe, Camera, MessageCircle } from 'lucide-react';

const CURRENT_YEAR = new Date().getFullYear();

const quickLinks = [
  { label: 'Customer Home', to: '/customer' },
  { label: 'System Overview', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Our Halls', to: '/halls' },
  { label: 'Facilities', to: '/facilities' },
  { label: 'Book an Event', to: '/booking' },
  { label: 'Track Booking', to: '/booking-status' },
  { label: 'Contact', to: '/contact' },
];

export default function PublicFooter() {
  return (
    <Box component="footer" sx={{ mt: 8, bgcolor: (t) => t.palette.mode === 'dark' ? '#141518' : '#1E1A1B', color: '#F5F1EC' }}>
      <Container maxWidth="xl" sx={{ py: { xs: 6, md: 8 } }}>
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, md: 4 }}>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
              <Box sx={{ width: 44, height: 44, borderRadius: '12px', background: 'linear-gradient(135deg, #7A1F3D 0%, #C8A96A 100%)', display: 'grid', placeItems: 'center', fontFamily: '"Playfair Display", serif', fontWeight: 800, fontSize: 18 }}>M</Box>
              <Box>
                <Typography sx={{ fontFamily: '"Playfair Display", serif', fontWeight: 700, fontSize: 24, lineHeight: 1.1 }}>Maniar'$</Typography>
                <Typography sx={{ fontSize: 10, letterSpacing: '0.22em', textTransform: 'uppercase', color: 'rgba(245,241,236,0.7)' }}>Banquet & Events</Typography>
              </Box>
            </Stack>
            <Typography sx={{ color: 'rgba(245,241,236,0.78)', maxWidth: 360, lineHeight: 1.8 }}>
              A premium destination for weddings, corporate gatherings, and unforgettable celebrations. We bring elegance, care, and flawless service to every event.
            </Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 2.5 }}>
              {[Globe, Camera, MessageCircle].map((Icon, i) => (
                <IconButton key={i} aria-label="social link" sx={{ color: '#F5F1EC', border: '1px solid rgba(245,241,236,0.2)', '&:hover': { bgcolor: 'rgba(200,169,106,0.15)', borderColor: '#C8A96A' } }}>
                  <Icon size={18} />
                </IconButton>
              ))}
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
            <Typography sx={{ fontWeight: 700, mb: 2, color: '#C8A96A', letterSpacing: '0.04em' }}>Quick Links</Typography>
            <Stack spacing={1.1}>
              {quickLinks.map((link) => (
                <MuiLink key={link.to} component={RouterLink} to={link.to} underline="none" sx={{ color: 'rgba(245,241,236,0.78)', '&:hover': { color: '#C8A96A' }, fontSize: 14 }}>
                  {link.label}
                </MuiLink>
              ))}
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
            <Typography sx={{ fontWeight: 700, mb: 2, color: '#C8A96A', letterSpacing: '0.04em' }}>Event Types</Typography>
            <Stack spacing={1.1} sx={{ color: 'rgba(245,241,236,0.78)', fontSize: 14 }}>
              {['Weddings & Receptions', 'Mehndi & Mayun', 'Corporate Events', 'Birthday Parties', 'Seminars & Conferences', 'Family Gatherings'].map((item) => (
                <Typography key={item} sx={{ fontSize: 14, color: 'rgba(245,241,236,0.78)' }}>{item}</Typography>
              ))}
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, md: 3 }}>
            <Typography sx={{ fontWeight: 700, mb: 2, color: '#C8A96A', letterSpacing: '0.04em' }}>Contact Us</Typography>
            <Stack spacing={1.5}>
              <Stack direction="row" spacing={1.2} alignItems="flex-start">
                <MapPin size={18} color="#C8A96A" style={{ marginTop: 2, flexShrink: 0 }} />
                <Typography sx={{ fontSize: 14, color: 'rgba(245,241,236,0.78)' }}>Main Boulevard, Lahore, Pakistan</Typography>
              </Stack>
              <Stack direction="row" spacing={1.2} alignItems="center">
                <Phone size={18} color="#C8A96A" />
                <Typography sx={{ fontSize: 14, color: 'rgba(245,241,236,0.78)' }}>+92 300 1234567</Typography>
              </Stack>
              <Stack direction="row" spacing={1.2} alignItems="center">
                <Mail size={18} color="#C8A96A" />
                <Typography sx={{ fontSize: 14, color: 'rgba(245,241,236,0.78)' }}>info@multitalentbanquet.com</Typography>
              </Stack>
              <Stack direction="row" spacing={1.2} alignItems="flex-start">
                <Clock size={18} color="#C8A96A" style={{ marginTop: 2, flexShrink: 0 }} />
                <Typography sx={{ fontSize: 14, color: 'rgba(245,241,236,0.78)' }}>Mon - Sun: 10:00 AM - 10:00 PM</Typography>
              </Stack>
            </Stack>
          </Grid>
        </Grid>
      </Container>
      <Divider sx={{ borderColor: 'rgba(245,241,236,0.12)' }} />
      <Container maxWidth="xl" sx={{ py: 2.5 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }}>
          <Typography sx={{ fontSize: 13, color: 'rgba(245,241,236,0.6)' }}>
            © {CURRENT_YEAR} Maniar'$ Banquet. All rights reserved.
          </Typography>
          <MuiLink component={RouterLink} to="/admin/login" underline="none" sx={{ fontSize: 13, color: 'rgba(245,241,236,0.55)', '&:hover': { color: '#C8A96A' } }}>
            Admin Portal
          </MuiLink>
        </Stack>
      </Container>
    </Box>
  );
}
