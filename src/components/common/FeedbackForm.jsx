import { useState } from 'react';
import { Alert, Button, Card, CardContent, Checkbox, FormControl, FormControlLabel, FormHelperText, FormLabel, Rating, Stack, TextField, Typography } from '@mui/material';
import { submitCustomerEntry } from '../../services/customerInbox';

export default function FeedbackForm() {
  const [rating, setRating] = useState(null);
  const [ratingError, setRatingError] = useState(false);
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setStatus(null);
    if (!rating) {
      setRatingError(true);
      return;
    }

    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    setSubmitting(true);
    try {
      await submitCustomerEntry('feedback', {
        name: fields.name, message: fields.message, rating,
        publicNameConsent: fields.publicNameConsent === 'on',
      });
      form.reset();
      setRating(null);
      setStatus({ severity: 'success', message: 'Thanks for sharing your feedback. It will appear publicly only if approved.' });
    } catch (error) {
      setStatus({ severity: 'error', message: error.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <CardContent sx={{ p: { xs: 3, md: 4 } }}>
        <Typography variant="h5" sx={{ fontWeight: 700, mb: 2.5 }}>Leave Feedback</Typography>
        <Stack component="form" spacing={2.5} onSubmit={submit}>
          {status && <Alert severity={status.severity}>{status.message}</Alert>}
          <FormControl component="fieldset" error={ratingError}>
            <FormLabel component="legend" required>Your rating</FormLabel>
            <Rating
              name="customer-rating"
              value={rating}
              size="large"
              onChange={(_, value) => {
                setRating(value);
                setRatingError(false);
              }}
            />
            {ratingError && <FormHelperText>Choose a rating from 1 to 5 stars.</FormHelperText>}
          </FormControl>
          <TextField required label="Your Name" name="name" slotProps={{ htmlInput: { maxLength: 120 } }} />
          <FormControlLabel control={<Checkbox name="publicNameConsent" />} label="Show my name with my review if it is approved" />
          <TextField multiline minRows={3} label="Comments (optional)" helperText="Approved reviews can show your rating, comment and submission time. Your name only appears if you opt in. Do not include contact details." name="message" slotProps={{ htmlInput: { maxLength: 2000 } }} />
          <Button type="submit" variant="contained" disabled={submitting} sx={{ alignSelf: 'flex-start' }}>
            {submitting ? 'Submitting…' : 'Submit Feedback'}
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}
