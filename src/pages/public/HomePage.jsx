import { Box, Button, Card, CardContent, Container, Grid, Stack, Typography, Chip } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { CalendarDays, ArrowRight, MapPin, Users, Sparkles, ShieldCheck, Clock, UtensilsCrossed, Car, Building2, Phone } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { formatCurrency } from '../../utils/formatters';
import PublicReviews from '../../components/common/PublicReviews';

const heroImage = '/venue/hero.webp';

const eventTypes = [
  { title: 'Weddings', desc: 'Grand celebrations with timeless elegance.', image: '/venue/weddings.webp' },
  { title: 'Corporate Events', desc: 'Professional setups for meetings and seminars.', image: '/venue/corporate.webp' },
  { title: 'Birthday Parties', desc: 'Joyful moments in a beautiful setting.', image: '/venue/birthdays.webp' },
  { title: 'Mehndi & Mayun', desc: 'Vibrant traditions with colorful decor.', image: '/venue/mehndi.webp' },
];

const whyUs = [
  { icon: <Building2 size={24} />, title: 'Elegant Venues', desc: 'Beautifully designed halls for every occasion and guest size.' },
  { icon: <UtensilsCrossed size={24} />, title: 'Catering Excellence', desc: 'Delicious menus and flexible catering options for your event.' },
  { icon: <Sparkles size={24} />, title: 'Custom Decoration', desc: 'Themes and decor tailored to your vision and celebration.' },
  { icon: <ShieldCheck size={24} />, title: 'Trusted Service', desc: 'A dedicated team ensuring your event runs smoothly.' },
  { icon: <Clock size={24} />, title: 'Easy Booking', desc: 'Simple booking request process with fast confirmation.' },
  { icon: <Car size={24} />, title: 'Convenient Parking', desc: 'Spacious parking and easy access for your guests.' },
];

const gallery = [
  '/venue/hero.webp',
  '/venue/reception.webp',
  '/venue/tablescape.webp',
  '/venue/interior.webp',
];

function SectionHeading({ eyebrow, title, subtitle, align = 'center', light = false }) {
  return (
    <Box sx={{ textAlign: align, mb: { xs: 4, md: 6 }, maxWidth: align === 'center' ? 720 : 720, mx: align === 'center' ? 'auto' : 0 }}>
      {eyebrow && <Typography sx={{ color: light ? 'secondary.light' : 'secondary.dark', fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', fontSize: 12, mb: 1.2 }}>{eyebrow}</Typography>}
      <Typography variant="h3" sx={{ fontWeight: 700, mb: 1.5, color: light ? '#fff' : 'text.primary', fontSize: { xs: 30, md: 44 } }}>{title}</Typography>
      {subtitle && <Typography sx={{ color: light ? 'rgba(255,255,255,0.82)' : 'text.secondary', fontSize: { xs: 15, md: 17 }, lineHeight: 1.8 }}>{subtitle}</Typography>}
    </Box>
  );
}

export default function HomePage() {
  const { publicHalls: halls } = useData();
  const featuredHalls = halls.filter((h) => h.isActive).slice(0, 3);

  return (
    <Box>
      {/* Hero */}
      <Box component="section" sx={{ bgcolor: '#21151D', color: '#FFF9EF', overflow: 'hidden' }}>
        <Container maxWidth="xl">
          <Grid container alignItems="center" spacing={{ xs: 4, md: 7 }} sx={{ py: { xs: 5, sm: 7, md: 9 } }}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Box sx={{ maxWidth: 650 }}>
                <Stack direction="row" spacing={1.3} alignItems="center" sx={{ mb: { xs: 2, md: 3 } }}>
                  <Box sx={{ width: 26, height: 1.5, bgcolor: '#DDBE81' }} />
                  <Typography variant="overline" sx={{ color: '#E8CB93', fontWeight: 700, letterSpacing: '.16em', lineHeight: 1.4 }}>
                    Maniar’s Banquet &amp; Events
                  </Typography>
                </Stack>
                <Typography variant="h1" sx={{ fontSize: { xs: 'clamp(2.45rem, 10vw, 3.6rem)', md: 'clamp(3.45rem, 5.1vw, 5.9rem)' }, lineHeight: 1.02, letterSpacing: '-0.045em', textWrap: 'balance', mb: 2.5 }}>
                  A beautiful setting
                  <Box component="span" sx={{ color: '#E8CB93', display: 'block' }}>for your next celebration.</Box>
                </Typography>
                <Typography sx={{ color: '#E3D7DC', fontSize: { xs: '1rem', md: '1.12rem' }, lineHeight: 1.8, maxWidth: 465, mb: 3.25 }}>
                  Find the right hall for a wedding, corporate event or family gathering, then send a booking request.
                </Typography>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                  <Button component={RouterLink} to="/booking" variant="contained" size="large" startIcon={<CalendarDays size={18} />}
                    sx={{ bgcolor: '#E8CB93', color: '#291B1F', minHeight: 50, '&:hover': { bgcolor: '#F1DDAE' } }}>
                    Book Your Event
                  </Button>
                  <Button component={RouterLink} to="/halls" variant="outlined" size="large" endIcon={<ArrowRight size={17} />}
                    sx={{ color: '#FFF9EF', borderColor: '#9A7D86', minHeight: 50, '&:hover': { borderColor: '#E8CB93', bgcolor: 'rgba(232,203,147,.08)' } }}>
                    Explore Halls
                  </Button>
                </Stack>
                <Stack direction="row" useFlexGap flexWrap="wrap" spacing={2.25} sx={{ mt: 3, pt: 2.5, borderTop: '1px solid rgba(232,203,147,.22)' }}>
                  {[{ icon: <ShieldCheck size={17} />, label: 'Hall availability' }, { icon: <Clock size={17} />, label: 'Booking status tracking' }].map(({ icon, label }) => (
                    <Stack key={label} direction="row" alignItems="center" spacing={0.75} sx={{ color: '#E8CB93' }}>
                      {icon}<Typography variant="caption" sx={{ color: '#E3D7DC' }}>{label}</Typography>
                    </Stack>
                  ))}
                </Stack>
              </Box>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }} sx={{ minWidth: 0 }}>
              <Box component="figure" aria-label="Banquet setup inspiration" sx={{
                position: 'relative', m: 0, minHeight: { xs: 235, sm: 330, md: 480 }, borderRadius: { xs: 4, md: 7 },
                border: '1px solid rgba(232,203,147,.36)', overflow: 'hidden', display: 'flex', alignItems: 'flex-end',
                backgroundColor: '#422A37',
                backgroundImage: `linear-gradient(0deg, rgba(36,20,31,.88), transparent 44%), url(${heroImage})`,
                backgroundSize: 'cover', backgroundPosition: '50% 50%',
              }}>
                <Box sx={{ position: 'absolute', inset: 10, borderRadius: 'inherit', border: '1px solid rgba(255,239,204,.26)', pointerEvents: 'none' }} />
                <Box component="figcaption" sx={{ position: 'relative', p: { xs: 2.75, md: 4 }, textShadow: '0 2px 10px rgba(0,0,0,.6)' }}>
                  <Typography variant="overline" sx={{ color: '#E8CB93', letterSpacing: '.15em' }}>Setup Inspiration</Typography>
                  <Typography variant="h5" sx={{ color: '#FFF9EF' }}>Weddings, receptions &amp; more</Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Intro / About snippet */}
      <Container maxWidth="xl" sx={{ py: { xs: 7, md: 10 } }}>
        <Grid container spacing={5} alignItems="center">
          <Grid size={{ xs: 12, md: 6 }}>
            <Box sx={{ position: 'relative', pr: { md: 3 } }}>
              <Box component="img" src="/venue/reception.webp" alt="Banquet interior inspiration" loading="lazy" sx={{ display: 'block', width: '100%', height: { xs: 340, md: 500 }, objectFit: 'cover', borderRadius: 4 }} />
              <Box sx={{ position: 'absolute', right: { xs: 16, md: 0 }, bottom: -24, bgcolor: 'primary.main', color: '#fff', p: 3, borderRadius: 3, boxShadow: 4, minWidth: 180 }}>
                <Typography sx={{ fontFamily: '"Playfair Display", serif', fontSize: 34, fontWeight: 800, lineHeight: 1, color: 'secondary.light' }}>Your day</Typography>
                <Typography sx={{ fontSize: 14, mt: 0.5, color: 'rgba(255,255,255,0.85)' }}>Your guests. Your celebration.</Typography>
              </Box>
            </Box>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography sx={{ color: 'secondary.dark', fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', fontSize: 12, mb: 1.2 }}>Welcome to Maniar’s Banquet</Typography>
            <Typography variant="h3" sx={{ fontWeight: 700, mb: 2.5, fontSize: { xs: 30, md: 44 } }}>A Venue Crafted for Grand Moments</Typography>
            <Typography color="text.secondary" sx={{ lineHeight: 1.9, mb: 2 }}>
              From intimate gatherings to grand receptions, Maniar’s Banquet is designed to host your most important occasions with style and comfort. Our halls combine elegant interiors, modern facilities, and a team that genuinely cares about your celebration.
            </Typography>
            <Typography color="text.secondary" sx={{ lineHeight: 1.9, mb: 3 }}>
              Whether you are planning a wedding, a corporate event, or a family celebration, we provide the perfect setting and support to make it seamless.
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <Button component={RouterLink} to="/about" variant="contained" endIcon={<ArrowRight size={18} />}>Learn More About Us</Button>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ color: 'text.secondary' }}>
                <Phone size={18} color="#7A1F3D" />
                <Typography fontWeight={600}>+92 300 1234567</Typography>
              </Stack>
            </Stack>
          </Grid>
        </Grid>
      </Container>

      {/* Featured Halls */}
      <Box sx={{ py: { xs: 7, md: 10 }, bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : '#F3EEEA' }}>
        <Container maxWidth="xl">
          <SectionHeading eyebrow="Our Venues" title="Elegant Halls for Every Occasion" subtitle="Choose from our beautifully designed halls, each offering a unique atmosphere, modern facilities, and flexible arrangements for your event." />
          <Grid container spacing={3}>
            {featuredHalls.map((hall) => (
              <Grid key={hall.id} size={{ xs: 12, md: 4 }}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', transition: 'transform 0.2s ease, box-shadow 0.2s ease', '&:hover': { transform: 'translateY(-4px)', boxShadow: 6 } }}>
                  <Box sx={{ position: 'relative' }}>
                    <Box component="img" src={hall.image} alt={hall.name} sx={{ width: '100%', height: 260, objectFit: 'cover', display: 'block' }} />
                    <Chip label={hall.isActive ? 'Available' : 'Unavailable'} color={hall.isActive ? 'success' : 'default'} size="small" sx={{ position: 'absolute', top: 16, left: 16, fontWeight: 700 }} />
                  </Box>
                  <CardContent sx={{ p: 3, flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>{hall.name}</Typography>
                    <Typography color="text.secondary" sx={{ mb: 2, lineHeight: 1.7, flex: 1 }}>{hall.description}</Typography>
                    <Stack direction="row" spacing={2} sx={{ mb: 2, color: 'text.secondary', flexWrap: 'wrap', rowGap: 1 }}>
                      <Stack direction="row" spacing={0.75} alignItems="center"><Users size={16} /><Typography variant="body2">Up to {hall.capacity} guests</Typography></Stack>
                      <Stack direction="row" spacing={0.75} alignItems="center"><MapPin size={16} /><Typography variant="body2">Lahore</Typography></Stack>
                    </Stack>
                    <Typography sx={{ fontWeight: 800, color: 'primary.main', fontSize: 18, mb: 2 }}>{formatCurrency(hall.pricePerEvent)} <Typography component="span" sx={{ fontSize: 13, color: 'text.secondary', fontWeight: 500 }}>/ event</Typography></Typography>
                    <Stack direction="row" spacing={1.5}>
                      <Button component={RouterLink} to={`/halls/${hall.id}`} variant="outlined" fullWidth>View Details</Button>
                      <Button component={RouterLink} to={`/booking?hallId=${hall.id}`} variant="contained" fullWidth>Book Now</Button>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Event Types */}
      <Container maxWidth="xl" sx={{ py: { xs: 7, md: 10 } }}>
        <SectionHeading eyebrow="Events We Host" title="Perfect for Every Celebration" subtitle="Whatever the occasion, our spaces and team are ready to bring your vision to life." />
        <Grid container spacing={3}>
          {eventTypes.map((ev) => (
            <Grid key={ev.title} size={{ xs: 12, sm: 6, md: 3 }}>
              <Box sx={{ position: 'relative', borderRadius: 4, overflow: 'hidden', height: 360, '&:hover img': { transform: 'scale(1.04)' }, '&:hover .overlay': { background: 'linear-gradient(180deg, rgba(20,16,17,0.15) 0%, rgba(20,16,17,0.78) 100%)' } }}>
                <Box component="img" src={ev.image} alt={ev.title} sx={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.35s ease' }} />
                <Box className="overlay" sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(20,16,17,0.10) 0%, rgba(20,16,17,0.72) 100%)', transition: 'background 0.3s ease' }} />
                <Box sx={{ position: 'absolute', left: 0, right: 0, bottom: 0, p: 3 }}>
                  <Typography variant="h5" sx={{ color: '#fff', fontWeight: 700, mb: 0.75 }}>{ev.title}</Typography>
                  <Typography sx={{ color: 'rgba(255,255,255,0.82)', fontSize: 14, lineHeight: 1.7 }}>{ev.desc}</Typography>
                </Box>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Why choose us */}
      <Box sx={{ py: { xs: 7, md: 10 }, bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : '#F9F6F2' }}>
        <Container maxWidth="xl">
          <SectionHeading eyebrow="Why Choose Us" title="Everything You Need, Under One Roof" subtitle="We combine beautiful venues, thoughtful amenities, and a dedicated team to make your event effortless and memorable." />
          <Grid container spacing={3}>
            {whyUs.map((item) => (
              <Grid key={item.title} size={{ xs: 12, sm: 6, md: 4 }}>
                <Card sx={{ height: '100%', p: 1 }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ width: 52, height: 52, borderRadius: 2.5, display: 'grid', placeItems: 'center', bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(200,169,106,0.12)' : 'rgba(122,31,61,0.08)', color: 'primary.main', mb: 2 }}>
                      {item.icon}
                    </Box>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>{item.title}</Typography>
                    <Typography color="text.secondary" sx={{ lineHeight: 1.8 }}>{item.desc}</Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Gallery */}
      <Container maxWidth="xl" sx={{ py: { xs: 7, md: 10 } }}>
        <SectionHeading eyebrow="Gallery" title="A Glimpse of Our Celebrations" subtitle="Beautiful spaces, unforgettable moments, and celebrations crafted with care." />
        <Grid container spacing={2}>
          {gallery.map((img, i) => (
            <Grid key={img} size={{ xs: 12, sm: 6, md: 6 }}>
              <Box component="img" src={img} alt={`Gallery ${i + 1}`} sx={{ width: '100%', height: { xs: 260, md: 360 }, objectFit: 'cover', borderRadius: 3, display: 'block' }} />
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Testimonials */}
      <Box sx={{ py: { xs: 7, md: 10 }, bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(200,169,106,0.06)' : '#F6F1EC' }}>
        <Container maxWidth="xl">
          <SectionHeading eyebrow="Guest feedback" title="Customer Reviews" subtitle="Read what guests have shared about their banquet experience." />
          <PublicReviews limit={12} />
        </Container>
      </Box>

      {/* CTA */}
      <Box sx={{ position: 'relative', py: { xs: 8, md: 10 }, overflow: 'hidden' }}>
        <Box sx={{ position: 'absolute', inset: 0, backgroundImage: 'url(/venue/tablescape.webp)', backgroundSize: 'cover', backgroundPosition: 'center' }} />
        <Box sx={{ position: 'absolute', inset: 0, bgcolor: 'rgba(45, 20, 28, 0.78)' }} />
        <Container maxWidth="md" sx={{ position: 'relative', textAlign: 'center' }}>
          <Typography sx={{ color: '#E3C98A', fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', fontSize: 12, mb: 1.5 }}>Plan Your Event</Typography>
          <Typography variant="h3" sx={{ color: '#fff', fontWeight: 700, mb: 2, fontSize: { xs: 30, md: 46 } }}>Let’s Make Your Next Celebration Extraordinary</Typography>
          <Typography sx={{ color: 'rgba(255,255,255,0.82)', lineHeight: 1.9, mb: 4, fontSize: 17 }}>
            Tell us about your event and our team will help you plan the perfect experience. Book your date today.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
            <Button component={RouterLink} to="/booking" variant="contained" size="large" startIcon={<CalendarDays size={20} />} sx={{ px: 4, py: 1.5 }}>Request a Booking</Button>
            <Button component={RouterLink} to="/contact" variant="outlined" size="large" sx={{ px: 4, py: 1.5, color: '#fff', borderColor: 'rgba(255,255,255,0.55)', '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.08)' } }}>Contact Us</Button>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
}
