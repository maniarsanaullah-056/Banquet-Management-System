import { useMemo, useState } from 'react';
import { Box, Button, Card, CardContent, Chip, Container, Grid, InputAdornment, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { Search, Users, ArrowRight, MapPin } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { formatCurrency } from '../../utils/formatters';

export default function HallsPage() {
  const { publicHalls: halls } = useData();
  const [query, setQuery] = useState('');
  const [minCap, setMinCap] = useState('');

  const filtered = useMemo(() => {
    return halls.filter((h) => {
      const matchQuery = !query || h.name.toLowerCase().includes(query.toLowerCase()) || (h.description || '').toLowerCase().includes(query.toLowerCase());
      const matchCap = !minCap || Number(h.capacity) >= Number(minCap);
      return matchQuery && matchCap;
    });
  }, [halls, query, minCap]);

  return (
    <Box>
      <Box sx={{ py: { xs: 7, md: 9 }, bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(200,169,106,0.06)' : '#F6F1EC', borderBottom: '1px solid', borderColor: 'divider' }}>
        <Container maxWidth="xl">
          <Typography sx={{ color: 'secondary.dark', fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', fontSize: 12, mb: 1.2 }}>Our Venues</Typography>
          <Typography variant="h2" sx={{ fontWeight: 700, fontSize: { xs: 34, md: 52 }, mb: 2 }}>Our Halls</Typography>
          <Typography color="text.secondary" sx={{ maxWidth: 700, lineHeight: 1.9, fontSize: 17 }}>
            Discover our collection of elegant halls designed for weddings, corporate events, and celebrations of every size.
          </Typography>
        </Container>
      </Box>

      <Container maxWidth="xl" sx={{ py: { xs: 5, md: 7 } }}>
        <Card sx={{ mb: 4, p: 2.5 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                placeholder="Search halls by name..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                InputProps={{ startAdornment: <InputAdornment position="start"><Search size={18} /></InputAdornment> }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField select fullWidth label="Minimum capacity" value={minCap} onChange={(e) => setMinCap(e.target.value)}>
                <MenuItem value="">Any capacity</MenuItem>
                <MenuItem value="100">100+ guests</MenuItem>
                <MenuItem value="200">200+ guests</MenuItem>
                <MenuItem value="300">300+ guests</MenuItem>
                <MenuItem value="500">500+ guests</MenuItem>
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Typography color="text.secondary" sx={{ textAlign: { md: 'right' } }}>{filtered.length} hall{filtered.length !== 1 ? 's' : ''} found</Typography>
            </Grid>
          </Grid>
        </Card>

        <Grid container spacing={3}>
          {filtered.map((hall) => (
            <Grid key={hall.id} size={{ xs: 12, md: 6, lg: 4 }}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', transition: 'transform 0.2s ease, box-shadow 0.2s ease', '&:hover': { transform: 'translateY(-4px)', boxShadow: 6 } }}>
                <Box sx={{ position: 'relative' }}>
                  <Box component="img" src={hall.image} alt={hall.name} sx={{ width: '100%', height: 270, objectFit: 'cover', display: 'block' }} />
                  <Stack direction="row" spacing={1} sx={{ position: 'absolute', top: 16, left: 16 }}>
                    <Chip label={hall.isActive ? 'Available' : 'Currently Unavailable'} color={hall.isActive ? 'success' : 'default'} size="small" sx={{ fontWeight: 700 }} />
                  </Stack>
                </Box>
                <CardContent sx={{ p: 3, display: 'flex', flexDirection: 'column', flex: 1 }}>
                  <Typography variant="h5" sx={{ fontWeight: 700, mb: 1, fontFamily: '"Playfair Display", serif' }}>{hall.name}</Typography>
                  <Typography color="text.secondary" sx={{ mb: 2, lineHeight: 1.75, flex: 1 }}>{hall.description}</Typography>
                  <Stack direction="row" spacing={2} sx={{ mb: 1.5, color: 'text.secondary', flexWrap: 'wrap', rowGap: 1 }}>
                    <Stack direction="row" spacing={0.75} alignItems="center"><Users size={16} /><Typography variant="body2">{hall.minGuests} - {hall.capacity} guests</Typography></Stack>
                    <Stack direction="row" spacing={0.75} alignItems="center"><MapPin size={16} /><Typography variant="body2">Lahore</Typography></Stack>
                  </Stack>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
                    {(hall.facilities || []).slice(0, 4).map((f) => (
                      <Chip key={f} label={f} size="small" variant="outlined" />
                    ))}
                  </Stack>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                    <Typography sx={{ fontWeight: 800, color: 'primary.main', fontSize: 20 }}>{formatCurrency(hall.pricePerEvent)}</Typography>
                    <Typography variant="body2" color="text.secondary">per event</Typography>
                  </Stack>
                  <Stack direction="row" spacing={1.5}>
                    <Button component={RouterLink} to={`/halls/${hall.id}`} variant="outlined" fullWidth endIcon={<ArrowRight size={16} />}>View Details</Button>
                    <Button component={RouterLink} to={`/booking?hallId=${hall.id}`} variant="contained" fullWidth disabled={!hall.isActive}>Book Now</Button>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
          {filtered.length === 0 && (
            <Grid size={{ xs: 12 }}>
              <Box sx={{ py: 8, textAlign: 'center', border: '1px dashed', borderColor: 'divider', borderRadius: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>No halls found</Typography>
                <Typography color="text.secondary">Try adjusting your search or filters.</Typography>
              </Box>
            </Grid>
          )}
        </Grid>
      </Container>
    </Box>
  );
}
