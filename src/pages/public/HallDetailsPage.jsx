import { useMemo, useState } from 'react';
import { useParams, Link as RouterLink } from 'react-router-dom';
import { Box, Button, Card, CardContent, Chip, Container, Divider, Grid, Stack, Typography, Alert } from '@mui/material';
import { Users, CheckCircle2, CalendarDays, MapPin, Clock } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { formatCurrency, formatDate, formatTime } from '../../utils/formatters';
import dayjs from 'dayjs';

export default function HallDetailsPage() {
  const { id } = useParams();
  const { halls, bookings } = useData();
  const hall = halls.find((h) => h.id === id);
  const [activeImage, setActiveImage] = useState(0);

  const bookedSlots = useMemo(() => {
    if (!hall) return [];
    return bookings
      .filter((b) => b.hallId === hall.id && b.status === 'confirmed' && dayjs(b.eventDate).isAfter(dayjs().subtract(1, 'day')))
      .sort((a, b) => dayjs(a.eventDate).valueOf() - dayjs(b.eventDate).valueOf())
      .slice(0, 8);
  }, [bookings, hall]);

  if (!hall) {
    return (
      <Container maxWidth="md" sx={{ py: 10, textAlign: 'center' }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>Hall not found</Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>The hall you are looking for does not exist or may have been removed.</Typography>
        <Button component={RouterLink} to="/halls" variant="contained">Back to Halls</Button>
      </Container>
    );
  }

  const gallery = hall.gallery && hall.gallery.length ? hall.gallery : [hall.image];

  return (
    <Box>
      <Box sx={{ py: { xs: 5, md: 7 }, bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(200,169,106,0.06)' : '#F6F1EC', borderBottom: '1px solid', borderColor: 'divider' }}>
        <Container maxWidth="xl">
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2, color: 'text.secondary', fontSize: 14 }}>
            <Typography component={RouterLink} to="/" sx={{ color: 'inherit', textDecoration: 'none', '&:hover': { color: 'primary.main' } }}>Home</Typography>
            <Typography>/</Typography>
            <Typography component={RouterLink} to="/halls" sx={{ color: 'inherit', textDecoration: 'none', '&:hover': { color: 'primary.main' } }}>Halls</Typography>
            <Typography>/</Typography>
            <Typography color="text.primary" sx={{ fontWeight: 600 }}>{hall.name}</Typography>
          </Stack>
          <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" spacing={2} alignItems={{ md: 'flex-end' }}>
            <Box>
              <Typography variant="h2" sx={{ fontWeight: 700, fontSize: { xs: 34, md: 52 }, mb: 1 }}>{hall.name}</Typography>
              <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap sx={{ color: 'text.secondary' }}>
                <Stack direction="row" spacing={0.75} alignItems="center"><Users size={16} /><Typography variant="body2">{hall.minGuests} - {hall.capacity} guests</Typography></Stack>
                <Stack direction="row" spacing={0.75} alignItems="center"><MapPin size={16} /><Typography variant="body2">Lahore, Pakistan</Typography></Stack>
                <Chip label={hall.isActive ? 'Available for Booking' : 'Currently Unavailable'} color={hall.isActive ? 'success' : 'default'} size="small" sx={{ fontWeight: 700 }} />
              </Stack>
            </Box>
            <Box sx={{ textAlign: { md: 'right' } }}>
              <Typography sx={{ fontSize: 13, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Starting from</Typography>
              <Typography sx={{ fontWeight: 800, color: 'primary.main', fontSize: { xs: 28, md: 36 }, fontFamily: '"Playfair Display", serif' }}>{formatCurrency(hall.pricePerEvent)}</Typography>
              <Typography variant="body2" color="text.secondary">per event</Typography>
            </Box>
          </Stack>
        </Container>
      </Box>

      <Container maxWidth="xl" sx={{ py: { xs: 5, md: 7 } }}>
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, lg: 8 }}>
            <Box sx={{ mb: 2 }}>
              <Box component="img" src={gallery[activeImage]} alt={hall.name} sx={{ width: '100%', height: { xs: 320, md: 520 }, objectFit: 'cover', borderRadius: 3, display: 'block' }} />
            </Box>
            {gallery.length > 1 && (
              <Stack direction="row" spacing={1.5} sx={{ mb: 4, overflowX: 'auto', pb: 0.5 }}>
                {gallery.map((img, i) => (
                  <Box
                    key={img + i}
                    component="img"
                    src={img}
                    alt={`${hall.name} ${i + 1}`}
                    onClick={() => setActiveImage(i)}
                    sx={{ width: 110, height: 78, objectFit: 'cover', borderRadius: 2, cursor: 'pointer', border: '2px solid', borderColor: activeImage === i ? 'primary.main' : 'transparent', opacity: activeImage === i ? 1 : 0.7, transition: 'all 0.2s ease' }}
                  />
                ))}
              </Stack>
            )}

            <Typography variant="h5" sx={{ fontWeight: 700, mb: 1.5 }}>About This Hall</Typography>
            <Typography color="text.secondary" sx={{ lineHeight: 1.9, mb: 4 }}>{hall.description}</Typography>

            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Card sx={{ height: '100%' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Hall Specifications</Typography>
                    <Stack spacing={1.5}>
                      {[
                        ['Maximum Capacity', `${hall.capacity} guests`],
                        ['Minimum Guests', `${hall.minGuests} guests`],
                        ['Pricing', `${formatCurrency(hall.pricePerEvent)} per event`],
                        ['Hourly Rate', hall.pricePerHour ? `${formatCurrency(hall.pricePerHour)} / hour` : 'Contact for details'],
                        ['Seating Arrangements', (hall.seatingArrangements || []).join(', ') || 'Flexible'],
                      ].map(([k, v]) => (
                        <Stack key={k} direction="row" justifyContent="space-between" spacing={2} sx={{ borderBottom: '1px dashed', borderColor: 'divider', pb: 1 }}>
                          <Typography color="text.secondary" variant="body2">{k}</Typography>
                          <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right' }}>{v}</Typography>
                        </Stack>
                      ))}
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Card sx={{ height: '100%' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Facilities</Typography>
                    <Grid container spacing={1.2}>
                      {(hall.facilities || []).map((f) => (
                        <Grid key={f} size={{ xs: 12, sm: 6 }}>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <CheckCircle2 size={16} color="#2E7D5B" />
                            <Typography variant="body2">{f}</Typography>
                          </Stack>
                        </Grid>
                      ))}
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            <Grid container spacing={3}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Card sx={{ height: '100%' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Catering Options</Typography>
                    <Stack spacing={1.2}>
                      {(hall.cateringOptions || []).map((c) => (
                        <Stack key={c} direction="row" spacing={1} alignItems="center">
                          <CheckCircle2 size={16} color="#C8A96A" />
                          <Typography variant="body2">{c}</Typography>
                        </Stack>
                      ))}
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Card sx={{ height: '100%' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Decoration Options</Typography>
                    <Stack spacing={1.2}>
                      {(hall.decorationOptions || []).map((d) => (
                        <Stack key={d} direction="row" spacing={1} alignItems="center">
                          <CheckCircle2 size={16} color="#C8A96A" />
                          <Typography variant="body2">{d}</Typography>
                        </Stack>
                      ))}
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Grid>

          <Grid size={{ xs: 12, lg: 4 }}>
            <Card sx={{ position: { lg: 'sticky' }, top: { lg: 100 }, p: 1 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>Reserve This Hall</Typography>
                <Typography color="text.secondary" sx={{ mb: 3, lineHeight: 1.8 }}>
                  Ready to plan your event? Submit a booking request and our team will confirm availability.
                </Typography>
                <Stack spacing={1.5} sx={{ mb: 3 }}>
                  <Stack direction="row" spacing={1.2} alignItems="center"><Users size={18} color="#7A1F3D" /><Typography variant="body2">Capacity: {hall.minGuests} - {hall.capacity} guests</Typography></Stack>
                  <Stack direction="row" spacing={1.2} alignItems="center"><CalendarDays size={18} color="#7A1F3D" /><Typography variant="body2">Flexible event scheduling</Typography></Stack>
                  <Stack direction="row" spacing={1.2} alignItems="center"><Clock size={18} color="#7A1F3D" /><Typography variant="body2">Custom time slots available</Typography></Stack>
                </Stack>
                <Button component={RouterLink} to={`/booking?hallId=${hall.id}`} variant="contained" fullWidth size="large" disabled={!hall.isActive} startIcon={<CalendarDays size={18} />} sx={{ mb: 1.5 }}>
                  Book This Hall
                </Button>
                <Button component={RouterLink} to="/contact" variant="outlined" fullWidth>
                  Ask a Question
                </Button>

                <Divider sx={{ my: 3 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.5 }}>Upcoming Confirmed Bookings</Typography>
                {bookedSlots.length === 0 ? (
                  <Alert severity="success" variant="outlined">No confirmed bookings coming up. This hall has good availability.</Alert>
                ) : (
                  <Stack spacing={1.2}>
                    {bookedSlots.map((b) => (
                      <Box key={b.id} sx={{ p: 1.5, borderRadius: 2, bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(255,255,255,0.04)' : '#FAF7F4', border: '1px solid', borderColor: 'divider' }}>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>{formatDate(b.eventDate)}</Typography>
                        <Typography variant="caption" color="text.secondary">{formatTime(b.startTime)} - {formatTime(b.endTime)}</Typography>
                      </Box>
                    ))}
                    <Typography variant="caption" color="text.secondary">These slots are already confirmed. Other times may be available on request.</Typography>
                  </Stack>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
