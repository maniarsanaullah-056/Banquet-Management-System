import { useState } from 'react';
import { Box, Button, Card, CardContent, Container, Grid, Stack, TextField, Typography, Alert } from '@mui/material';
import { MapPin, Phone, Mail, Clock, Send } from 'lucide-react';
import { useNotification } from '../../context/NotificationContext';

export default function ContactPage() {
  const { notify } = useNotification();
  const [form, setForm] = useState({ name: '', phone: '', email: '', message: '' });
  const [sent, setSent] = useState(false);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.message.trim()) {
      notify('Please fill in name, phone, and message.', 'error');
      return;
    }
    // Frontend-only demo: no backend. We store message locally for demo.
    const messages = JSON.parse(localStorage.getItem('banquet_contact_messages') || '[]');
    messages.push({ ...form, id: Date.now(), createdAt: new Date().toISOString() });
    localStorage.setItem('banquet_contact_messages', JSON.stringify(messages));
    setSent(true);
    setForm({ name: '', phone: '', email: '', message: '' });
    notify('Message sent. We will get back to you soon.', 'success');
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
            <Card>
              <CardContent sx={{ p: { xs: 3, md: 4 } }}>
                <Typography variant="h5" sx={{ fontWeight: 700, mb: 2.5 }}>Send a Message</Typography>
                {sent && <Alert severity="success" sx={{ mb: 2.5 }}>Your message has been saved locally (demo). For a real system, this would be sent to the team.</Alert>}
                <Box component="form" onSubmit={handleSubmit} noValidate>
                  <Grid container spacing={2.5}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField fullWidth label="Your Name *" name="name" value={form.name} onChange={handleChange} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField fullWidth label="Phone Number *" name="phone" value={form.phone} onChange={handleChange} />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                      <TextField fullWidth label="Email (optional)" name="email" value={form.email} onChange={handleChange} />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                      <TextField fullWidth label="Message *" name="message" value={form.message} onChange={handleChange} multiline minRows={5} />
                    </Grid>
                  </Grid>
                  <Button type="submit" variant="contained" size="large" sx={{ mt: 3 }} startIcon={<Send size={18} />}>Send Message</Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
