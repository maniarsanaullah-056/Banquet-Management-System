import { Box, Card, CardContent, Container, Grid, Stack, Typography } from '@mui/material';
import { Target, Heart, ShieldCheck, Sparkles } from 'lucide-react';

const values = [
  { icon: <Heart size={24} />, title: 'Care in Every Detail', desc: 'We treat every event like our own, with thoughtful planning and genuine hospitality.' },
  { icon: <Sparkles size={24} />, title: 'Elegant Experiences', desc: 'Beautiful spaces, refined decor, and an atmosphere that elevates every celebration.' },
  { icon: <ShieldCheck size={24} />, title: 'Reliable Service', desc: 'From booking to event day, our team is committed to smooth, dependable execution.' },
  { icon: <Target size={24} />, title: 'Made for Your Vision', desc: 'Flexible arrangements and personalized options to match your event needs.' },
];

export default function AboutPage() {
  return (
    <Box>
      <Box sx={{ py: { xs: 7, md: 9 }, bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(200,169,106,0.06)' : '#F6F1EC', borderBottom: '1px solid', borderColor: 'divider' }}>
        <Container maxWidth="xl">
          <Typography sx={{ color: 'secondary.dark', fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', fontSize: 12, mb: 1.2 }}>About Us</Typography>
          <Typography variant="h2" sx={{ fontWeight: 700, fontSize: { xs: 34, md: 52 }, mb: 2 }}>A Place for Life’s Best Moments</Typography>
          <Typography color="text.secondary" sx={{ maxWidth: 760, lineHeight: 1.9, fontSize: 17 }}>
            Multi-Talent Banquet is a premium event venue built around one simple idea: every celebration deserves to feel special.
          </Typography>
        </Container>
      </Box>

      <Container maxWidth="xl" sx={{ py: { xs: 6, md: 9 } }}>
        <Grid container spacing={5} alignItems="center">
          <Grid size={{ xs: 12, md: 6 }}>
            <Box component="img" src="https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=1200&q=80&auto=format&fit=crop" alt="Banquet hall" sx={{ width: '100%', height: { xs: 320, md: 480 }, objectFit: 'cover', borderRadius: 4 }} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography variant="h3" sx={{ fontWeight: 700, mb: 2.5, fontSize: { xs: 30, md: 42 } }}>Our Story</Typography>
            <Typography color="text.secondary" sx={{ lineHeight: 1.9, mb: 2 }}>
              Multi-Talent Banquet was created to offer a venue where elegance meets convenience. We understand that events are more than dates on a calendar — they are memories in the making. That’s why we focus on the details that matter: beautiful halls, flexible arrangements, quality service, and a welcoming experience for you and your guests.
            </Typography>
            <Typography color="text.secondary" sx={{ lineHeight: 1.9, mb: 2 }}>
              From weddings and mehndi functions to corporate seminars and family gatherings, our spaces are designed to adapt to your occasion. Our team works closely with you to make sure everything feels just right.
            </Typography>
            <Stack direction="row" spacing={4} sx={{ mt: 3, flexWrap: 'wrap', rowGap: 2 }}>
              {[{ v: '3+', l: 'Event Halls' }, { v: '500+', l: 'Guest Capacity' }, { v: '24/7', l: 'Booking Requests' }].map((s) => (
                <Box key={s.l}>
                  <Typography sx={{ fontFamily: '"Playfair Display", serif', fontWeight: 800, fontSize: 32, color: 'primary.main' }}>{s.v}</Typography>
                  <Typography variant="body2" color="text.secondary">{s.l}</Typography>
                </Box>
              ))}
            </Stack>
          </Grid>
        </Grid>
      </Container>

      <Box sx={{ py: { xs: 6, md: 9 }, bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : '#F9F6F2' }}>
        <Container maxWidth="xl">
          <Box sx={{ textAlign: 'center', mb: 5 }}>
            <Typography sx={{ color: 'secondary.dark', fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', fontSize: 12, mb: 1.2 }}>Our Values</Typography>
            <Typography variant="h3" sx={{ fontWeight: 700, fontSize: { xs: 30, md: 42 } }}>What We Stand For</Typography>
          </Box>
          <Grid container spacing={3}>
            {values.map((v) => (
              <Grid key={v.title} size={{ xs: 12, sm: 6, md: 3 }}>
                <Card sx={{ height: '100%' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ width: 52, height: 52, borderRadius: 2.5, display: 'grid', placeItems: 'center', bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(200,169,106,0.12)' : 'rgba(122,31,61,0.08)', color: 'primary.main', mb: 2 }}>{v.icon}</Box>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>{v.title}</Typography>
                    <Typography color="text.secondary" sx={{ lineHeight: 1.8 }}>{v.desc}</Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>
    </Box>
  );
}
