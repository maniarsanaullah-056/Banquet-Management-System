import PublicReviews from '../../components/common/PublicReviews';
import { useState } from 'react';
import { Box, Button, Card, CardContent, Container, Grid, Stack, TextField, Typography, Alert } from '@mui/material';
import { MapPin, Phone, Mail, Clock, Send } from 'lucide-react';
import FeedbackForm from '../../components/common/FeedbackForm';
import { submitCustomerEntry } from '../../services/customerInbox';

const initial = { name: '', phone: '', email: '', message: '' };

export default function ContactPage() {
  const [form, setForm] = useState(initial);
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);
    setSubmitting(true);
    try {
      await submitCustomerEntry('messages', form);
      setForm(initial);
      setStatus({ severity: 'success', message: 'Your message was sent to the banquet team.' });
    } catch (error) {
      setStatus({ severity: 'error', message: error.message });
    } finally {
      setSubmitting(false);
    }
  };

  const info = [
    { icon: <MapPin size={20} />, title: 'Visit Us', lines: ['Main Boulevard, Lahore, Pakistan'] },
    { icon: <Phone size={20} />, title: 'Call Us', lines: ['+92 300 1234567', '+92 42 12345678'] },
    { icon: <Mail size={20} />, title: 'Email Us', lines: ['info@multitalentbanquet.com'] },
    { icon: <Clock size={20} />, title: 'Working Hours', lines: ['Mon - Sun: 10:00 AM - 10:00 PM'] },
  ];

  return (
    <Box>
      <Box sx={{ py: { xs: 7, md: 9 }, bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(200,169,106,0.06)' : '#F6F1EC', borderBottom: '1px solid', borderColor: 'divider' }}>
        <Container maxWidth="xl">
          <Typography sx={{ color: 'secondary.dark', fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', fontSize: 12, mb: 1.2 }}>Contact Us</Typography>
          <Typography variant="h2" sx={{ fontWeight: 700, fontSize: { xs: 34, md: 52 }, mb: 2 }}>Get in Touch</Typography>
          <Typography color="text.secondary" sx={{ maxWidth: 760, lineHeight: 1.9, fontSize: 17 }}>
            Have a question or want to plan your event? We’d love to hear from you.
          </Typography>
        </Container>
      </Box>

      <Container maxWidth="xl" sx={{ py: { xs: 6, md: 9 } }}>
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, md: 5 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>Let’s Plan Your Event</Typography>
            <Typography color="text.secondary" sx={{ lineHeight: 1.9, mb: 4 }}>
              Reach out to us for hall availability, pricing, or any special requirements. Our team is here to help you create a memorable celebration.
            </Typography>
            <Stack spacing={2.5}>
              {info.map((item) => (
                <Stack key={item.title} direction="row" spacing={2} alignItems="flex-start">
                  <Box sx={{ width: 44, height: 44, borderRadius: 2, display: 'grid', placeItems: 'center', bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(200,169,106,0.12)' : 'rgba(122,31,61,0.08)', color: 'primary.main', flexShrink: 0 }}>
                    {item.icon}
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 700, mb: 0.25 }}>{item.title}</Typography>
                    {item.lines.map((l) => <Typography key={l} variant="body2" color="text.secondary">{l}</Typography>)}
                  </Box>
                </Stack>
              ))}
            </Stack>
          </Grid>
          <Grid size={{ xs: 12, md: 7 }}>
            <Stack spacing={3}>
              <Card>
                <CardContent sx={{ p: { xs: 3, md: 4 } }}>
                  <Typography variant="h5" sx={{ fontWeight: 700, mb: 2.5 }}>Send a Message</Typography>
                  {status && <Alert severity={status.severity} sx={{ mb: 2.5 }}>{status.message}</Alert>}
                  <Box component="form" onSubmit={handleSubmit}>
                    <Grid container spacing={2.5}>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField fullWidth required label="Your Name" name="name" slotProps={{ htmlInput: { maxLength: 120 } }} value={form.name} onChange={handleChange} />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField fullWidth required type="tel" label="Phone Number" name="phone" slotProps={{ htmlInput: { maxLength: 40 } }} value={form.phone} onChange={handleChange} />
                      </Grid>
                      <Grid size={{ xs: 12 }}>
                        <TextField fullWidth type="email" label="Email (optional)" name="email" slotProps={{ htmlInput: { maxLength: 254 } }} value={form.email} onChange={handleChange} />
                      </Grid>
                      <Grid size={{ xs: 12 }}>
                        <TextField fullWidth required label="Message" name="message" slotProps={{ htmlInput: { maxLength: 2000 } }} value={form.message} onChange={handleChange} multiline minRows={5} />
                      </Grid>
                    </Grid>
                    <Button type="submit" variant="contained" size="large" sx={{ mt: 3 }} startIcon={<Send size={18} />} disabled={submitting}>{submitting ? 'Sending…' : 'Send Message'}</Button>
                  </Box>
                </CardContent>
              </Card>
              <FeedbackForm />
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
