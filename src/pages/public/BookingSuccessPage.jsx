import { useParams, Link as RouterLink, useLocation } from 'react-router-dom';
import { Box, Button, Card, CardContent, Container, Divider, Stack, Typography } from '@mui/material';
import { CheckCircle2, CalendarDays, Search, Home } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { formatCurrency, formatDate, formatTime } from '../../utils/formatters';
import StatusChip from '../../components/common/StatusChip';

export default function BookingSuccessPage() {
  const { reference } = useParams();
  const location = useLocation();
  const { bookings } = useData();
  const booking = location.state?.booking || bookings.find((b) => b.reference === reference);

  return (
    <Container maxWidth="md" sx={{ py: { xs: 6, md: 10 } }}>
      <Card sx={{ overflow: 'hidden' }}>
        <Box sx={{ py: 5, px: 3, textAlign: 'center', bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(46,125,91,0.12)' : '#F1F8F4', borderBottom: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ width: 72, height: 72, borderRadius: '50%', bgcolor: 'success.main', color: '#fff', display: 'grid', placeItems: 'center', mx: 'auto', mb: 2.5 }}>
            <CheckCircle2 size={36} />
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>Booking Request Received!</Typography>
          <Typography color="text.secondary" sx={{ maxWidth: 520, mx: 'auto', lineHeight: 1.8 }}>
            Thank you. Your booking request has been submitted successfully. Our team will review it and confirm shortly.
          </Typography>
        </Box>
        <CardContent sx={{ p: { xs: 3, md: 4 } }}>
          <Box sx={{ textAlign: 'center', mb: 3, p: 2.5, borderRadius: 2, bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(255,255,255,0.04)' : '#FAF7F4', border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 700 }}>Booking Reference</Typography>
            <Typography sx={{ fontSize: { xs: 24, md: 32 }, fontWeight: 800, color: 'primary.main', mt: 0.5, letterSpacing: '0.04em' }}>{reference}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>Save this reference to track your booking status.</Typography>
          </Box>

          {booking ? (
            <Stack spacing={1.5}>
              {[
                ['Customer Name', booking.customerName],
                ['Phone', booking.phone],
                ['Hall', booking.hallName],
                ['Event Type', booking.eventType],
                ['Event Date', formatDate(booking.eventDate)],
                ['Time', `${formatTime(booking.startTime)} - ${formatTime(booking.endTime)}`],
                ['Guests', booking.guestCount],
                ['Estimated Amount', formatCurrency(booking.totalAmount)],
              ].map(([k, v]) => (
                <Stack key={k} direction="row" justifyContent="space-between" spacing={2} sx={{ py: 0.75, borderBottom: '1px dashed', borderColor: 'divider' }}>
                  <Typography color="text.secondary" variant="body2">{k}</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right' }}>{v || '-'}</Typography>
                </Stack>
              ))}
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ pt: 1 }}>
                <Typography color="text.secondary" variant="body2">Status</Typography>
                <StatusChip status={booking.status} />
              </Stack>
            </Stack>
          ) : (
            <Typography color="text.secondary" sx={{ textAlign: 'center' }}>Booking details will be available when you track your booking.</Typography>
          )}

          <Divider sx={{ my: 3 }} />
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="center">
            <Button component={RouterLink} to={`/booking-status?ref=${encodeURIComponent(reference || '')}${booking?.phone ? `&phone=${encodeURIComponent(booking.phone)}` : ''}`} variant="contained" startIcon={<Search size={18} />}>Track Booking</Button>
            <Button component={RouterLink} to="/booking" variant="outlined" startIcon={<CalendarDays size={18} />}>Book Another Event</Button>
            <Button component={RouterLink} to="/" variant="text" startIcon={<Home size={18} />}>Go Home</Button>
          </Stack>
        </CardContent>
      </Card>
    </Container>
  );
}
