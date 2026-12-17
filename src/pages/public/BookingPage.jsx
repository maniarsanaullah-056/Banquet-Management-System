import PublicReviews from '../../components/common/PublicReviews';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Alert, Box, Button, Card, CardContent, Checkbox, Container, FormControl, FormControlLabel, FormGroup, FormHelperText,
  Grid, InputAdornment, MenuItem, Stack, TextField, Typography,
} from '@mui/material';
import { Send, Info } from 'lucide-react';
import dayjs from 'dayjs';
import { useData } from '../../context/DataContext';
import { useNotification } from '../../context/NotificationContext';
import { validateBooking } from '../../utils/validation';
import { formatCurrency, formatTime } from '../../utils/formatters';
import { api } from '../../services/api';
import EventTimeField from '../../components/common/EventTimeField';

const eventTypes = ['Wedding Reception', 'Walima', 'Mehndi', 'Mayun', 'Engagement', 'Birthday Party', 'Corporate Event', 'Seminar / Conference', 'Family Gathering', 'Other'];
const foodOptions = ['None', 'Light Refreshments', 'Hi-Tea', 'Lunch', 'Dinner', 'Full Buffet', 'Custom Menu'];
const stageOptions = ['No stage required', 'Simple stage', 'Decorated stage', 'Premium stage with LED backdrop'];
const parkingOptions = ['No special parking', 'General parking', 'Reserved parking', 'Valet parking'];

const initial = {
  customerName: '', phone: '', email: '', eventType: '', hallId: '',
  eventDate: '', startTime: '', endTime: '', guestCount: '',
  foodRequirements: '', cateringRequirements: '', decorationRequirements: '',
  stageRequirements: '', parkingRequirements: '', specialInstructions: '',
  additionalFacilities: [],
};

function BookingSectionHeading({ step, children }) {
  return (
    <Stack direction="row" alignItems="center" spacing={1.3} sx={{ mb: 2.5, pb: 1.25, borderBottom: '1px solid', borderColor: 'divider' }}>
      <Box aria-hidden="true" sx={{ width: 32, height: 32, display: 'grid', placeItems: 'center', borderRadius: 2, bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(200,169,106,.16)' : '#F4E6D2', color: (t) => t.palette.mode === 'dark' ? 'secondary.light' : 'primary.dark', fontWeight: 800, fontSize: '.72rem' }}>{step}</Box>
      <Typography component="h2" variant="h6">{children}</Typography>
    </Stack>
  );
}

export default function BookingPage() {
  const { publicHalls: halls, dataLoading, dataError, requestBooking } = useData();
  const { notify } = useNotification();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState(() => ({ ...initial, hallId: searchParams.get('hallId') || '' }));
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [availability, setAvailability] = useState(null);
  const selectedHall = halls.find((hall) => hall.id === form.hallId);
  const hallId = selectedHall?.id;
  const { eventDate, startTime, endTime } = form;
  const slotQuery = hallId && eventDate && startTime && endTime > startTime
    ? new URLSearchParams({ hallId, eventDate, startTime, endTime }).toString()
    : '';
  const conflict = availability?.query === slotQuery && availability.available === false;

  useEffect(() => {
    if (!slotQuery) return undefined;
    const request = new AbortController();
    api(`/availability?${slotQuery}`, { signal: request.signal })
      .then(({ available }) => { if (!request.signal.aborted) setAvailability({ query: slotQuery, available }); })
      .catch(() => {
        // The booking endpoint checks the current slot again when submitted.
      });
    return () => request.abort();
  }, [slotQuery]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => {
      if (name !== 'hallId') return { ...f, [name]: value };
      const hall = halls.find((item) => item.id === value);
      return {
        ...f, hallId: value,
        cateringRequirements: hall?.cateringOptions?.[0] || '',
        decorationRequirements: hall?.decorationOptions?.[0] || '',
      };
    });
    setErrors((prev) => ({ ...prev, [name]: undefined, conflict: undefined }));
  };

  const toggleFacility = (facility) => {
    setForm((f) => {
      const has = f.additionalFacilities.includes(facility);
      return { ...f, additionalFacilities: has ? f.additionalFacilities.filter((x) => x !== facility) : [...f.additionalFacilities, facility] };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    const bookingForm = { ...form, hallId: hallId || '', totalAmount: selectedHall?.pricePerEvent };
    const { valid, errors: nextErrors, normalized } = validateBooking(bookingForm, { hall: selectedHall });
    const payload = {
      ...bookingForm,
      eventDate: normalized?.eventDate || form.eventDate,
      startTime: normalized?.startTime || form.startTime,
      endTime: normalized?.endTime || form.endTime,
    };
    if (conflict) {
      nextErrors.conflict = 'This hall already has a confirmed booking for the selected time slot. Please choose a different time or hall.';
    }
    setErrors(nextErrors);
    if (!valid || conflict) {
      notify('Please fix the highlighted fields.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const booking = await requestBooking(payload);
      notify('Booking request submitted successfully.', 'success');
      navigate(`/booking/success/${booking.reference}`, { state: { booking } });
    } catch (err) {
      if (err.fields?.length) setErrors(Object.fromEntries(err.fields.map(({ field, message }) => [field, message])));
      if (err.status === 409) setErrors((prev) => ({ ...prev, conflict: err.message }));
      notify(err.message || 'Failed to submit booking.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box>
      <Box sx={{ py: { xs: 4, md: 6 }, color: '#FFF9EF', background: 'radial-gradient(ellipse at 100% 0%, #63394A 0%, transparent 68%), #2D1D29' }}>
        <Container maxWidth="xl">
          <Typography variant="overline" sx={{ color: '#E8CB93', fontWeight: 750, letterSpacing: '.16em' }}>Plan your event</Typography>
          <Typography component="h1" variant="h2" sx={{ fontSize: { xs: 34, md: 54 }, lineHeight: 1.08, mb: 1.5 }}>Booking Request</Typography>
          <Typography sx={{ color: '#E6D9DF', maxWidth: 620, lineHeight: 1.8 }}>
            Send us your details and preferred date. Our team will confirm availability. No account needed.
          </Typography>
        </Container>
      </Box>

      <Container maxWidth="xl" sx={{ py: { xs: 5, md: 7 } }}>
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, lg: 8 }}>
            <Card>
              <CardContent sx={{ p: { xs: 2.5, md: 4 } }}>
                <Box component="form" onSubmit={handleSubmit} noValidate>
                  <BookingSectionHeading step="01">Your Information</BookingSectionHeading>
                  <Grid container spacing={2.5}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField fullWidth label="Full Name *" name="customerName" value={form.customerName} onChange={handleChange} error={!!errors.customerName} helperText={errors.customerName} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField fullWidth label="Mobile Number *" name="phone" value={form.phone} onChange={handleChange} error={!!errors.phone} helperText={errors.phone || 'e.g. 03001234567'} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField fullWidth label="Email (optional)" name="email" value={form.email} onChange={handleChange} error={!!errors.email} helperText={errors.email} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField select fullWidth label="Event Type *" name="eventType" value={form.eventType} onChange={handleChange} error={!!errors.eventType} helperText={errors.eventType}>
                        {eventTypes.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                      </TextField>
                    </Grid>
                  </Grid>

                  <Box sx={{ mt: 4 }}><BookingSectionHeading step="02">Event Details</BookingSectionHeading></Box>
                  <Grid container spacing={2.5}>
                    {dataError && <Grid size={12}><Alert severity="error">{dataError}</Alert></Grid>}
                    {!dataLoading && !dataError && !halls.length && <Grid size={12}><Alert severity="info">No halls are available for booking yet.</Alert></Grid>}
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField select fullWidth label="Select Hall *" name="hallId" value={hallId || ''} disabled={dataLoading || !halls.length} onChange={handleChange} error={!!errors.hallId} helperText={errors.hallId}>
                        {halls.map((h) => <MenuItem key={h.id} value={h.id}>{h.name} ({h.capacity} guests)</MenuItem>)}
                      </TextField>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField fullWidth label="Event Date *" name="eventDate" type="date" value={form.eventDate} onChange={handleChange} error={!!errors.eventDate} helperText={errors.eventDate} slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: dayjs().format('YYYY-MM-DD') } }} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <EventTimeField label="Event Start Time" name="startTime" value={form.startTime} onChange={handleChange} error={errors.startTime} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <EventTimeField label="Event End Time" name="endTime" value={form.endTime} onChange={handleChange} error={errors.endTime} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField fullWidth label="Guest Count *" name="guestCount" type="number" value={form.guestCount} onChange={handleChange} error={!!errors.guestCount} helperText={errors.guestCount || (selectedHall ? `Max ${selectedHall.capacity} guests` : '')} inputProps={{ min: 1 }} />
                    </Grid>
                  </Grid>

                  {conflict && <Alert severity="warning" sx={{ mt: 2.5 }}>This hall already has a confirmed booking for the selected time slot. You can still submit a request for a different time, but this slot is not available.</Alert>}
                  {errors.conflict && <Alert severity="error" sx={{ mt: 2.5 }}>{errors.conflict}</Alert>}

                  <Box sx={{ mt: 4 }}><BookingSectionHeading step="03">Services & Requirements</BookingSectionHeading></Box>
                  <Grid container spacing={2.5}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField select fullWidth label="Food Requirements" name="foodRequirements" value={form.foodRequirements} onChange={handleChange}>
                        {foodOptions.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                      </TextField>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField select fullWidth label="Catering Requirements" name="cateringRequirements" value={form.cateringRequirements} onChange={handleChange}>
                        <MenuItem value="">Select catering option</MenuItem>
                        {(selectedHall?.cateringOptions?.length ? selectedHall.cateringOptions : ['In-house Catering', 'External Catering Allowed', 'Custom Menu']).map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                      </TextField>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField select fullWidth label="Decoration Requirements" name="decorationRequirements" value={form.decorationRequirements} onChange={handleChange}>
                        <MenuItem value="">Select decoration option</MenuItem>
                        {(selectedHall?.decorationOptions?.length ? selectedHall.decorationOptions : ['Floral Stage', 'Theme Decor', 'Minimal Decor']).map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                      </TextField>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField select fullWidth label="Stage Requirements" name="stageRequirements" value={form.stageRequirements} onChange={handleChange}>
                        {stageOptions.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                      </TextField>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField select fullWidth label="Parking Requirements" name="parkingRequirements" value={form.parkingRequirements} onChange={handleChange}>
                        {parkingOptions.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                      </TextField>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField fullWidth label="Estimated Total Amount (PKR) *" name="totalAmount" type="number" value={selectedHall?.pricePerEvent ?? ''} error={!!errors.totalAmount} helperText={errors.totalAmount || 'Based on selected hall. Final amount may be confirmed by admin.'} slotProps={{ input: { readOnly: true, startAdornment: <InputAdornment position="start">PKR</InputAdornment> } }} />
                    </Grid>

                    {selectedHall?.facilities?.length > 0 && (
                      <Grid size={{ xs: 12 }}>
                        <FormControl component="fieldset">
                          <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>Additional Facilities</Typography>
                          <FormGroup row>
                            {selectedHall.facilities.map((f) => (
                              <FormControlLabel key={f} control={<Checkbox checked={form.additionalFacilities.includes(f)} onChange={() => toggleFacility(f)} />} label={f} />
                            ))}
                          </FormGroup>
                          <FormHelperText>Select any facilities you need for your event.</FormHelperText>
                        </FormControl>
                      </Grid>
                    )}

                    <Grid size={{ xs: 12 }}>
                      <TextField fullWidth label="Special Instructions" name="specialInstructions" value={form.specialInstructions} onChange={handleChange} multiline minRows={3} placeholder="Any special requests, timing notes, or details we should know..." />
                    </Grid>
                  </Grid>

                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 4 }} alignItems={{ sm: 'center' }}>
                    <Button type="submit" variant="contained" size="large" disabled={submitting || dataLoading || !halls.length} startIcon={<Send size={18} />} sx={{ px: 4 }}>
                      {submitting ? 'Submitting...' : 'Submit Booking Request'}
                    </Button>
                    <Typography variant="body2" color="text.secondary">By submitting, you agree to be contacted by our team for confirmation.</Typography>
                  </Stack>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, lg: 4 }}>
            <Stack spacing={2.5}>
              <Card variant="outlined">
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Booking Summary</Typography>
                  {selectedHall ? (
                    <Stack spacing={1.5}>
                      <Box component="img" src={selectedHall.image} alt={selectedHall.name} sx={{ width: '100%', height: 180, objectFit: 'cover', borderRadius: 2, mb: 1 }} />
                      <Typography sx={{ fontWeight: 700, fontSize: 18 }}>{selectedHall.name}</Typography>
                      <Typography variant="body2" color="text.secondary">Capacity: {selectedHall.minGuests} - {selectedHall.capacity} guests</Typography>
                      <Typography variant="body2" color="text.secondary">Price: {formatCurrency(selectedHall.pricePerEvent)} per event</Typography>
                      {form.eventDate && <Typography variant="body2" color="text.secondary">Date: {dayjs(form.eventDate).format('DD MMM YYYY')}</Typography>}
                      {form.startTime && form.endTime && <Typography variant="body2" color="text.secondary">Time: {formatTime(form.startTime)} - {formatTime(form.endTime)}</Typography>}
                      {form.guestCount && <Typography variant="body2" color="text.secondary">Guests: {form.guestCount}</Typography>}
                      <Box sx={{ pt: 1.5, mt: 1, borderTop: '1px solid', borderColor: 'divider' }}>
                        <Stack direction="row" justifyContent="space-between">
                          <Typography sx={{ fontWeight: 600 }}>Estimated Total</Typography>
                          <Typography sx={{ fontWeight: 800, color: 'primary.main' }}>{selectedHall ? formatCurrency(selectedHall.pricePerEvent) : '-'}</Typography>
                        </Stack>
                      </Box>
                    </Stack>
                  ) : (
                    <Typography color="text.secondary">Select a hall to see booking summary.</Typography>
                  )}
                </CardContent>
              </Card>

              <Card sx={{ bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(200,169,106,0.08)' : '#FBF7F2' }}>
                <CardContent sx={{ p: 3 }}>
                  <Stack direction="row" spacing={1.5}>
                    <Info size={20} color="#7A1F3D" style={{ marginTop: 2, flexShrink: 0 }} />
                    <Box>
                      <Typography sx={{ fontWeight: 700, mb: 0.75 }}>How it works</Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.8 }}>
                        1. Submit your booking request.<br />
                        2. Receive a booking reference number.<br />
                        3. Our team reviews and confirms availability.<br />
                        4. Track your status anytime using your reference and phone number.
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Stack>
          </Grid>
        </Grid>
        <Box sx={{ mt: 5 }}>
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>Customer Reviews</Typography>
          <PublicReviews />
        </Box>
      </Container>
    </Box>
  );
}
