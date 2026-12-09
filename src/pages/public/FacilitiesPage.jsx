import { Box, Card, CardContent, Container, Grid, Typography } from '@mui/material';
import { UtensilsCrossed, Sparkles, Music, Car, Wind, ShieldCheck, Wifi, Lamp, Camera, Users } from 'lucide-react';

const facilities = [
  { icon: <UtensilsCrossed size={26} />, title: 'Catering Services', desc: 'In-house and custom catering options with a variety of menus for every taste and occasion.' },
  { icon: <Sparkles size={26} />, title: 'Decoration & Themes', desc: 'Beautiful floral, traditional, and modern decor setups tailored to your event theme.' },
  { icon: <Music size={26} />, title: 'Sound System', desc: 'Professional audio setup for speeches, music, and entertainment throughout your event.' },
  { icon: <Lamp size={26} />, title: 'Stage & Lighting', desc: 'Elegant stage setups and ambient LED lighting to create the perfect atmosphere.' },
  { icon: <Wind size={26} />, title: 'Air Conditioning', desc: 'Fully air-conditioned halls to keep your guests comfortable in every season.' },
  { icon: <Car size={26} />, title: 'Parking & Valet', desc: 'Spacious parking area with valet options for a smooth guest experience.' },
  { icon: <ShieldCheck size={26} />, title: 'Generator Backup', desc: 'Reliable power backup so your celebration continues without interruption.' },
  { icon: <Wifi size={26} />, title: 'Wi-Fi & Projector', desc: 'Connectivity and presentation equipment for corporate events and seminars.' },
  { icon: <Camera size={26} />, title: 'Photo-Friendly Spaces', desc: 'Beautiful interiors and setups that make every photo memorable.' },
  { icon: <Users size={26} />, title: 'Bridal Room', desc: 'A private, comfortable bridal room for preparation and relaxation.' },
];

export default function FacilitiesPage() {
  return (
    <Box>
      <Box sx={{ py: { xs: 7, md: 9 }, bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(200,169,106,0.06)' : '#F6F1EC', borderBottom: '1px solid', borderColor: 'divider' }}>
        <Container maxWidth="xl">
          <Typography sx={{ color: 'secondary.dark', fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', fontSize: 12, mb: 1.2 }}>Facilities</Typography>
          <Typography variant="h2" sx={{ fontWeight: 700, fontSize: { xs: 34, md: 52 }, mb: 2 }}>Facilities & Services</Typography>
          <Typography color="text.secondary" sx={{ maxWidth: 760, lineHeight: 1.9, fontSize: 17 }}>
            Everything you need for a seamless event — from catering and decor to comfort and convenience.
          </Typography>
        </Container>
      </Box>

      <Container maxWidth="xl" sx={{ py: { xs: 6, md: 9 } }}>
        <Grid container spacing={3}>
          {facilities.map((f) => (
            <Grid key={f.title} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card sx={{ height: '100%' }}>
                <CardContent sx={{ p: 3.5 }}>
                  <Box sx={{ width: 56, height: 56, borderRadius: 2.5, display: 'grid', placeItems: 'center', bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(200,169,106,0.12)' : 'rgba(122,31,61,0.08)', color: 'primary.main', mb: 2.5 }}>
                    {f.icon}
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>{f.title}</Typography>
                  <Typography color="text.secondary" sx={{ lineHeight: 1.8 }}>{f.desc}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
}
