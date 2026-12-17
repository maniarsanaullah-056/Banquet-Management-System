import { useEffect, useState } from 'react';
import { Box, Card, CardContent, Grid, Rating, Typography } from '@mui/material';
import { loadPublicReviews } from '../../services/customerInbox';

export default function PublicReviews({ limit = 3 }) {
  const [result, setResult] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    loadPublicReviews(controller.signal)
      .then(({ reviews }) => { if (!controller.signal.aborted) setResult({ reviews }); })
      .catch(() => { if (!controller.signal.aborted) setResult({ unavailable: true }); });
    return () => controller.abort();
  }, []);

  return (
    <Box component="section" aria-label="Customer reviews">
      {!result ? (
        <Typography color="text.secondary" role="status">Loading customer reviews…</Typography>
      ) : result.unavailable ? (
        <Typography color="text.secondary">Customer reviews are temporarily unavailable.</Typography>
      ) : !result.reviews.length ? (
        <Typography color="text.secondary">No published reviews yet.</Typography>
      ) : (
        <Grid container spacing={2}>
          {result.reviews.slice(0, limit).map((review) => (
            <Grid key={review.id} size={{ xs: 12, md: 4 }}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardContent sx={{ p: 2.5 }}>
                  <Rating value={review.rating} readOnly size="small" />
                  {review.text && (
                    <Typography color="text.secondary" sx={{ mt: 1, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                      {review.text}
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}
