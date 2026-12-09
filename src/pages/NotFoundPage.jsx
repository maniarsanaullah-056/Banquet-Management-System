import { Box, Button, Container, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <Container maxWidth="sm" sx={{ py: 12, textAlign: 'center' }}>
      <Typography sx={{ fontFamily: '"Playfair Display", serif', fontSize: { xs: 72, md: 110 }, fontWeight: 800, color: 'primary.main', lineHeight: 1 }}>404</Typography>
      <Typography variant="h4" sx={{ fontWeight: 700, mt: 2, mb: 1.5 }}>Page Not Found</Typography>
      <Typography color="text.secondary" sx={{ mb: 4, lineHeight: 1.8 }}>
        The page you’re looking for doesn’t exist or has been moved.
      </Typography>
      <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Button component={RouterLink} to="/" variant="contained">Go Home</Button>
        <Button component={RouterLink} to="/halls" variant="outlined">Browse Halls</Button>
      </Box>
    </Container>
  );
}
