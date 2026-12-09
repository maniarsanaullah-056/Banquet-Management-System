import { useEffect, useMemo, useState } from 'react';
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
import { formatCurrency } from '../../utils/formatters';
import { hasBookingConflict } from '../../utils/calculations';

const eventTypes = ['Wedding Reception', 'Walima', 'Mehndi', 'Mayun', 'Engagement', 'Birthday Party', 'Corporate Event', 'Seminar / Conference', 'Family Gathering', 'Other'];
const foodOptions = ['None', 'Light Refreshments', 'Hi-Tea', 'Lunch', 'Dinner', 'Full Buffet', 'Custom Menu'];
const stageOptions = ['No stage required', 'Simple stage', 'Decorated stage', 'Premium stage with LED backdrop'];
const parkingOptions = ['No special parking', 'General parking', 'Reserved parking', 'Valet parking'];

const initial = {
  customerName: '', phone: '', email: '', eventType: '', hallId: '',
  eventDate: '', startTime: '', endTime: '', guestCount: '',
  foodRequirements: '', cateringRequirements: '', decorationRequirements: '',
  stageRequirements: '', parkingRequirements: '', specialInstructions: '',
  additionalFacilities: [], totalAmount: '',
};

export default function BookingPage() {
  const { halls, bookings, addBooking } = useData();
  const { notify } = useNotification();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const activeHalls = useMemo(() => halls.filter((h) => h.isActive), [halls]);
  const selectedHall = useMemo(() => halls.find((h) => h.id === form.hallId) || null, [halls, form.hallId]);

  useEffect(() => {
    const hallId = searchParams.get('hallId');
    if (hallId && halls.some((h) => h.id === hallId)) {
      setForm((f) => ({ ...f, hallId }));
    }
  }, [searchParams, halls]);

  useEffect(() => {
    if (selectedHall) {
      setForm((f) => ({ ...f, totalAmount: f.totalAmount || String(selectedHall.pricePerEvent), cateringRequirements: f.cateringRequirements || (selectedHall.cateringOptions?.[0] || ''), decorationRequirements: f.decorationRequirements || (selectedHall.decorationOptions?.[0] || '') }));
    }
  }, [selectedHall?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const conflict = useMemo(() => {
    if (!form.hallId || !form.eventDate || !form.startTime || !form.endTime) return false;
    return hasBookingConflict(bookings, { hallId: form.hallId, eventDate: form.eventDate, startTime: form.startTime, endTime: form.endTime });
  }, [bookings, form.hallId, form.eventDate, form.startTime, form.endTime]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined, conflict: undefined }));
  };

  const toggleFacility = (facility) => {
    setForm((f) => {
      const has = f.additionalFacilities.includes(facility);
      return { ...f, additionalFacilities: has ? f.additionalFacilities.filter((x) => x !== facility) : [...f.additionalFacilities, facility] };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { valid, errors: nextErrors, normalized } = validateBooking(form, { hall: selectedHall, bookings });
    const payload = {
      ...form,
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
      const booking = addBooking({ ...payload, status: 'pending' });
      notify('Booking request submitted successfully.', 'success');
      navigate(`/booking/success/${booking.reference}`, { state: { booking } });
    } catch (err) {
      notify(err.message || 'Failed to submit booking.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box>
      <Box sx={{ py: { xs: 7, md: 9 }, bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(200,169,106,0.06)' : '#F6F1EC', borderBottom: '1px solid', borderColor: 'divider' }}>
        <Container maxWidth="xl">
          <Typography sx={{ color: 'secondary.dark', fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', fontSize: 12, mb: 1.2 }}>Book Your Event</Typography>
          <Typography variant="h2" sx={{ fontWeight: 700, fontSize: { xs: 34, md: 52 }, mb: 2 }}>Booking Request</Typography>
          <Typography color="text.secondary" sx={{ maxWidth: 760, lineHeight: 1.9, fontSize: 17 }}>
            Fill in your event details below. Our team will review your request and confirm your booking shortly. No account needed.
          </Typography>
        </Container>
      </Box>

      <Container maxWidth="xl" sx={{ py: { xs: 5, md: 7 } }}>
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, lg: 8 }}>
            <Card>
              <CardContent sx={{ p: { xs: 2.5, md: 4 } }}>
                <Box component="form" onSubmit={handleSubmit} noValidate>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 2.5 }}>Your Information</Typography>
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

                  <Typography variant="h6" sx={{ fontWeight: 700, mt: 4, mb: 2.5 }}>Event Details</Typography>
                  <Grid container spacing={2.5}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField select fullWidth label="Select Hall *" name="hallId" value={form.hallId} onChange={handleChange} error={!!errors.hallId} helperText={errors.hallId}>
                        {activeHalls.map((h) => <MenuItem key={h.id} value={h.id}>{h.name} ({h.capacity} guests)</MenuItem>)}
                      </TextField>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField fullWidth label="Event Date *" name="eventDate" type="date" value={form.eventDate} onChange={handleChange} error={!!errors.eventDate} helperText={errors.eventDate} InputLabelProps={{ shrink: true }} inputProps={{ min: dayjs().format('YYYY-MM-DD') }} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <TextField fullWidth label="Starting Time *" name="startTime" type="time" value={form.startTime} onChange={handleChange} error={!!errors.startTime} helperText={errors.startTime} InputLabelProps={{ shrink: true }} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <TextField fullWidth label="Ending Time *" name="endTime" type="time" value={form.endTime} onChange={handleChange} error={!!errors.endTime} helperText={errors.endTime} InputLabelProps={{ shrink: true }} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <TextField fullWidth label="Guest Count *" name="guestCount" type="number" value={form.guestCount} onChange={handleChange} error={!!errors.guestCount} helperText={errors.guestCount || (selectedHall ? `Max ${selectedHall.capacity} guests` : '')} inputProps={{ min: 1 }} />
                    </Grid>
                  </Grid>

                  {conflict && <Alert severity="warning" sx={{ mt: 2.5 }}>This hall already has a confirmed booking for the selected time slot. You can still submit a request for a different time, but this slot is not available.</Alert>}
                  {errors.conflict && <Alert severity="error" sx={{ mt: 2.5 }}>{errors.conflict}</Alert>}

                  <Typography variant="h6" sx={{ fontWeight: 700, mt: 4, mb: 2.5 }}>Services & Requirements</Typography>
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
                      <TextField fullWidth label="Estimated Total Amount (PKR) *" name="totalAmount" type="number" value={form.totalAmount} onChange={handleChange} error={!!errors.totalAmount} helperText={errors.totalAmount || 'Based on selected hall. Final amount may be confirmed by admin.'} InputProps={{ startAdornment: <InputAdornment position="start">PKR</InputAdornment> }} />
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
                    <Button type="submit" variant="contained" size="large" disabled={submitting} startIcon={<Send size={18} />} sx={{ px: 4 }}>
                      {submitting ? 'Submitting...' : 'Submit Booking Request'}
                    </Button>
                    <Typography variant="body2" color="text.secondary">By submitting, you agree to be contacted by our team for confirmation.</Typography>
                  </Stack>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, lg: 4 }}>
            <Stack spacing={3}>
              <Card>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Booking Summary</Typography>
                  {selectedHall ? (
                    <Stack spacing={1.5}>
                      <Box component="img" src={selectedHall.image} alt={selectedHall.name} sx={{ width: '100%', height: 180, objectFit: 'cover', borderRadius: 2, mb: 1 }} />
                      <Typography sx={{ fontWeight: 700, fontSize: 18 }}>{selectedHall.name}</Typography>
                      <Typography variant="body2" color="text.secondary">Capacity: {selectedHall.minGuests} - {selectedHall.capacity} guests</Typography>
                      <Typography variant="body2" color="text.secondary">Price: {formatCurrency(selectedHall.pricePerEvent)} per event</Typography>
                      {form.eventDate && <Typography variant="body2" color="text.secondary">Date: {dayjs(form.eventDate).format('DD MMM YYYY')}</Typography>}
                      {form.startTime && form.endTime && <Typography variant="body2" color="text.secondary">Time: {form.startTime} - {form.endTime}</Typography>}
                      {form.guestCount && <Typography variant="body2" color="text.secondary">Guests: {form.guestCount}</Typography>}
                      <Box sx={{ pt: 1.5, mt: 1, borderTop: '1px solid', borderColor: 'divider' }}>
                        <Stack direction="row" justifyContent="space-between">
                          <Typography sx={{ fontWeight: 600 }}>Estimated Total</Typography>
                          <Typography sx={{ fontWeight: 800, color: 'primary.main' }}>{form.totalAmount ? formatCurrency(form.totalAmount) : '-'}</Typography>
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
      </Container>
    </Box>
  );
}
