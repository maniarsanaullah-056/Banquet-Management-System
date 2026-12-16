import { Box, Button, Card, CardContent, Container, Grid, Stack, Typography, Avatar, Rating, Chip } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { CalendarDays, ArrowRight, MapPin, Users, Sparkles, ShieldCheck, Clock, UtensilsCrossed, Car, Building2, Phone } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { formatCurrency } from '../../utils/formatters';

const heroImage = 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1800&q=80&auto=format&fit=crop';

const eventTypes = [
  { title: 'Weddings', desc: 'Grand celebrations with timeless elegance.', image: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800&q=80&auto=format&fit=crop' },
  { title: 'Corporate Events', desc: 'Professional setups for meetings and seminars.', image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=800&q=80&auto=format&fit=crop' },
  { title: 'Birthday Parties', desc: 'Joyful moments in a beautiful setting.', image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800&q=80&auto=format&fit=crop' },
  { title: 'Mehndi & Mayun', desc: 'Vibrant traditions with colorful decor.', image: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=800&q=80&auto=format&fit=crop' },
];

const whyUs = [
  { icon: <Building2 size={24} />, title: 'Elegant Venues', desc: 'Beautifully designed halls for every occasion and guest size.' },
  { icon: <UtensilsCrossed size={24} />, title: 'Catering Excellence', desc: 'Delicious menus and flexible catering options for your event.' },
  { icon: <Sparkles size={24} />, title: 'Custom Decoration', desc: 'Themes and decor tailored to your vision and celebration.' },
  { icon: <ShieldCheck size={24} />, title: 'Trusted Service', desc: 'A dedicated team ensuring your event runs smoothly.' },
  { icon: <Clock size={24} />, title: 'Easy Booking', desc: 'Simple booking request process with fast confirmation.' },
  { icon: <Car size={24} />, title: 'Convenient Parking', desc: 'Spacious parking and easy access for your guests.' },
];

const testimonials = [
  { name: 'Ayesha Khan', event: 'Wedding Reception', text: 'Multi-Talent Banquet made our wedding unforgettable. The hall was stunning and the team handled everything perfectly.', rating: 5 },
  { name: 'Hassan Raza', event: 'Corporate Seminar', text: 'Professional setup, great sound system, and smooth coordination. Highly recommended for corporate events.', rating: 5 },
  { name: 'Sara Malik', event: 'Birthday Party', text: 'Beautiful decor and amazing service. Our guests loved the ambiance. Will definitely book again.', rating: 5 },
];

const gallery = [
  'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=900&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=900&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1478146896981-b80fe463b330?w=900&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=900&q=80&auto=format&fit=crop',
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
      <Box sx={{ position: 'relative', minHeight: { xs: 620, md: 760 }, display: 'flex', alignItems: 'center', overflow: 'hidden' }}>
        <Box sx={{ position: 'absolute', inset: 0, backgroundImage: `url(${heroImage})`, backgroundSize: 'cover', backgroundPosition: 'center', transform: 'scale(1.01)' }} />
        <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(25,18,20,0.82) 0%, rgba(25,18,20,0.58) 45%, rgba(25,18,20,0.28) 100%)' }} />
        <Container maxWidth="xl" sx={{ position: 'relative', py: { xs: 8, md: 10 } }}>
          <Box sx={{ maxWidth: 760 }}>
            <Chip label="Premium Banquet & Event Venue" sx={{ mb: 3, bgcolor: 'rgba(200,169,106,0.18)', color: '#F2DDAA', border: '1px solid rgba(200,169,106,0.35)', fontWeight: 700, backdropFilter: 'blur(6px)' }} />
            <Typography variant="h1" sx={{ color: '#fff', fontSize: { xs: 40, sm: 54, md: 72 }, lineHeight: 1.05, mb: 2.5, fontWeight: 800 }}>
              Where Every Celebration
              <Box component="span" sx={{ color: '#E3C98A', display: 'block' }}>Becomes a Memory</Box>
            </Typography>
            <Typography sx={{ color: 'rgba(255,255,255,0.86)', fontSize: { xs: 16, md: 20 }, lineHeight: 1.8, maxWidth: 640, mb: 4 }}>
              Maniar's-Banquet offers elegant halls, thoughtful service, and seamless planning for weddings, corporate events, and life’s most special moments.
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <Button component={RouterLink} to="/booking" variant="contained" size="large" startIcon={<CalendarDays size={20} />} sx={{ px: 3.5, py: 1.5, fontSize: 16 }}>
                Book Your Event
              </Button>
              <Button component={RouterLink} to="/halls" variant="outlined" size="large" endIcon={<ArrowRight size={18} />} sx={{ px: 3.5, py: 1.5, fontSize: 16, color: '#fff', borderColor: 'rgba(255,255,255,0.55)', '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.08)' } }}>
                Explore Halls
              </Button>
            </Stack>
            <Stack direction="row" spacing={4} sx={{ mt: 5, flexWrap: 'wrap', rowGap: 2 }}>
              {[{ value: '3+', label: 'Elegant Halls' }, { value: '500+', label: 'Guest Capacity' }, { value: '100%', label: 'Dedicated Support' }].map((s) => (
                <Box key={s.label}>
                  <Typography sx={{ color: '#E3C98A', fontWeight: 800, fontSize: 28, fontFamily: '"Playfair Display", serif' }}>{s.value}</Typography>
                  <Typography sx={{ color: 'rgba(255,255,255,0.75)', fontSize: 13, letterSpacing: '0.04em' }}>{s.label}</Typography>
                </Box>
              ))}
            </Stack>
          </Box>
        </Container>
      </Box>

      {/* Intro / About snippet */}
      <Container maxWidth="xl" sx={{ py: { xs: 7, md: 10 } }}>
        <Grid container spacing={5} alignItems="center">
          <Grid size={{ xs: 12, md: 6 }}>
            <Box sx={{ position: 'relative', pr: { md: 3 } }}>
              <Box component="img" src="https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=1000&q=80&auto=format&fit=crop" alt="Banquet interior" sx={{ width: '100%', height: { xs: 340, md: 500 }, objectFit: 'cover', borderRadius: 4 }} />
              <Box sx={{ position: 'absolute', right: { xs: 16, md: 0 }, bottom: -24, bgcolor: 'primary.main', color: '#fff', p: 3, borderRadius: 3, boxShadow: 4, minWidth: 180 }}>
                <Typography sx={{ fontFamily: '"Playfair Display", serif', fontSize: 34, fontWeight: 800, lineHeight: 1, color: 'secondary.light' }}>10+</Typography>
                <Typography sx={{ fontSize: 14, mt: 0.5, color: 'rgba(255,255,255,0.85)' }}>Years of creating<br />beautiful moments</Typography>
              </Box>
            </Box>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography sx={{ color: 'secondary.dark', fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', fontSize: 12, mb: 1.2 }}>Welcome to Multi-Talent</Typography>
            <Typography variant="h3" sx={{ fontWeight: 700, mb: 2.5, fontSize: { xs: 30, md: 44 } }}>A Venue Crafted for Grand Moments</Typography>
            <Typography color="text.secondary" sx={{ lineHeight: 1.9, mb: 2 }}>
              From intimate gatherings to grand receptions, Multi-Talent Banquet is designed to host your most important occasions with style and comfort. Our halls combine elegant interiors, modern facilities, and a team that genuinely cares about your celebration.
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
          <SectionHeading eyebrow="Testimonials" title="Loved by Our Guests" subtitle="Hear from families and businesses who trusted us with their special occasions." />
          <Grid container spacing={3}>
            {testimonials.map((t) => (
              <Grid key={t.name} size={{ xs: 12, md: 4 }}>
                <Card sx={{ height: '100%', p: 1 }}>
                  <CardContent sx={{ p: 3 }}>
                    <Rating value={t.rating} readOnly size="small" sx={{ mb: 2 }} />
                    <Typography color="text.secondary" sx={{ lineHeight: 1.9, mb: 3, minHeight: 96 }}>
                      “{t.text}”
                    </Typography>
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <Avatar sx={{ bgcolor: 'primary.main', fontWeight: 700 }}>{t.name.charAt(0)}</Avatar>
                      <Box>
                        <Typography sx={{ fontWeight: 700, fontSize: 15 }}>{t.name}</Typography>
                        <Typography variant="caption" color="text.secondary">{t.event}</Typography>
                      </Box>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* CTA */}
      <Box sx={{ position: 'relative', py: { xs: 8, md: 10 }, overflow: 'hidden' }}>
        <Box sx={{ position: 'absolute', inset: 0, backgroundImage: 'url(https://images.unsplash.com/photo-1478146896981-b80fe463b330?w=1600&q=80&auto=format&fit=crop)', backgroundSize: 'cover', backgroundPosition: 'center' }} />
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
