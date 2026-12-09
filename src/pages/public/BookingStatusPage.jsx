import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Alert, Box, Button, Card, CardContent, Container, Grid, Stack, TextField, Typography } from '@mui/material';
import { Search } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { formatCurrency, formatDate, formatTime } from '../../utils/formatters';
import StatusChip from '../../components/common/StatusChip';
import { getBookingFinancials } from '../../utils/calculations';

export default function BookingStatusPage() {
  const { bookings, payments, getBookingByReference } = useData();
  const [searchParams] = useSearchParams();
  const [reference, setReference] = useState(searchParams.get('ref') || '');
  const [phone, setPhone] = useState(searchParams.get('phone') || '');
  const [result, setResult] = useState(null);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');

  const doSearch = (refVal = reference, phoneVal = phone) => {
    setError('');
    if (!refVal.trim() || !phoneVal.trim()) {
      setError('Please enter both booking reference and mobile number.');
      setResult(null);
      setSearched(true);
      return;
    }
    const found = getBookingByReference(refVal.trim(), phoneVal.trim());
    setResult(found);
    setSearched(true);
  };

  useEffect(() => {
    const ref = searchParams.get('ref');
    const ph = searchParams.get('phone');
    if (ref && ph) {
      setReference(ref);
      setPhone(ph);
      doSearch(ref, ph);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // keep result in sync if bookings update
  useEffect(() => {
    if (searched && reference && phone) {
      const found = getBookingByReference(reference, phone);
      setResult(found);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookings]);

  const financials = result ? getBookingFinancials(result, payments) : null;

  return (
    <Box>
      <Box sx={{ py: { xs: 7, md: 9 }, bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(200,169,106,0.06)' : '#F6F1EC', borderBottom: '1px solid', borderColor: 'divider' }}>
        <Container maxWidth="xl">
          <Typography sx={{ color: 'secondary.dark', fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', fontSize: 12, mb: 1.2 }}>Booking Tracking</Typography>
          <Typography variant="h2" sx={{ fontWeight: 700, fontSize: { xs: 34, md: 52 }, mb: 2 }}>Track Your Booking</Typography>
          <Typography color="text.secondary" sx={{ maxWidth: 700, lineHeight: 1.9, fontSize: 17 }}>
            Enter your booking reference and mobile number to check the current status of your booking request.
          </Typography>
        </Container>
      </Box>

      <Container maxWidth="md" sx={{ py: { xs: 5, md: 7 } }}>
        <Card sx={{ mb: 4 }}>
          <CardContent sx={{ p: { xs: 2.5, md: 4 } }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2.5 }}>Find Your Booking</Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField fullWidth label="Booking Reference *" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="e.g. BK-20261208-ABCD" />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField fullWidth label="Mobile Number *" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="e.g. 03001234567" />
              </Grid>
            </Grid>
            {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
            <Button variant="contained" sx={{ mt: 2.5 }} startIcon={<Search size={18} />} onClick={() => doSearch()}>
              Check Status
            </Button>
          </CardContent>
        </Card>

        {searched && !result && !error && (
          <Alert severity="warning">No booking found for the provided reference and phone number. Please check your details and try again.</Alert>
        )}

        {result && (
          <Card>
            <CardContent sx={{ p: { xs: 2.5, md: 4 } }}>
              <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={2} sx={{ mb: 3 }}>
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 700 }}>Booking Reference</Typography>
                  <Typography variant="h5" sx={{ fontWeight: 800, color: 'primary.main' }}>{result.reference}</Typography>
                </Box>
                <Box>
                  <StatusChip status={result.status} size="medium" />
                </Box>
              </Stack>

              <Grid container spacing={2}>
                {[
                  ['Customer Name', result.customerName],
                  ['Phone', result.phone],
                  ['Event Type', result.eventType],
                  ['Hall', result.hallName],
                  ['Event Date', formatDate(result.eventDate)],
                  ['Time', `${formatTime(result.startTime)} - ${formatTime(result.endTime)}`],
                  ['Guests', result.guestCount],
                  ['Estimated Total', formatCurrency(result.totalAmount)],
                  ['Amount Paid', formatCurrency(financials?.paid || 0)],
                  ['Remaining Balance', formatCurrency(financials?.remaining || 0)],
                ].map(([k, v]) => (
                  <Grid key={k} size={{ xs: 12, sm: 6 }}>
                    <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : '#FAF8F6', border: '1px solid', borderColor: 'divider', height: '100%' }}>
                      <Typography variant="caption" color="text.secondary">{k}</Typography>
                      <Typography sx={{ fontWeight: 600, mt: 0.25 }}>{v || '-'}</Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>

              {result.specialInstructions && (
                <Box sx={{ mt: 2.5, p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                  <Typography variant="caption" color="text.secondary">Special Instructions</Typography>
                  <Typography variant="body2" sx={{ mt: 0.5 }}>{result.specialInstructions}</Typography>
                </Box>
              )}

              <Alert severity={result.status === 'confirmed' ? 'success' : result.status === 'cancelled' ? 'error' : result.status === 'completed' ? 'info' : 'warning'} sx={{ mt: 3 }}>
                {result.status === 'pending' && 'Your booking request is pending review. Our team will confirm it soon.'}
                {result.status === 'confirmed' && 'Your booking is confirmed. We look forward to hosting your event.'}
                {result.status === 'cancelled' && 'This booking has been cancelled. Please contact us for assistance.'}
                {result.status === 'completed' && 'This event has been completed. Thank you for choosing Multi-Talent Banquet.'}
              </Alert>
            </CardContent>
          </Card>
        )}
      </Container>
    </Box>
  );
}
