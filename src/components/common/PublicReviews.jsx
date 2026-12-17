import { useEffect, useState } from 'react';
import { Box, Card, CardContent, Grid, Rating, Typography } from '@mui/material';
import { loadPublicReviews } from '../../services/customerInbox';

const submittedDateTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Karachi', weekday: 'short', day: 'numeric', month: 'short',
  year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true,
});

function reviewDateLabel(value) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? `${submittedDateTime.format(date)} PKT` : '';
}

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
                  <Typography sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}>{review.name || 'Banquet guest'}</Typography>
                  {reviewDateLabel(review.submittedAt) && (
                    <Typography component="time" dateTime={review.submittedAt} variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                      {reviewDateLabel(review.submittedAt)}
                    </Typography>
                  )}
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
